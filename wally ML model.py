import os
import warnings
import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
from sklearn.metrics.pairwise import cosine_similarity

warnings.filterwarnings("ignore")







def load_data(data_dir):
    transactions = pd.read_csv(os.path.join(data_dir, "transaction.csv"))
    children     = pd.read_csv(os.path.join(data_dir, "child.csv"))
    merchants    = pd.read_csv(os.path.join(data_dir, "merchant.csv"))
    categories   = pd.read_csv(os.path.join(data_dir, "category.csv"))

    print(f"Loaded {len(transactions)} transactions for {children['child_id'].nunique()} children")

    if transactions.empty:
        raise ValueError("transaction.csv is empty — cannot train without data")
    if children.empty:
        raise ValueError("child.csv is empty")

    # attach category name to each merchant
    merchants = merchants.merge(categories[["category_id", "category_name"]], on="category_id", how="left")

    # build one big table: transaction + merchant name + category name + child info
    df = transactions.merge(
        merchants[["merchant_id", "merchant_name", "category_name"]],
        on="merchant_id", how="left"
    )
    df = df.merge(
        children[["child_id", "age", "balance", "spending_limit"]],
        on="child_id", how="left"
    )

    # only keep successful transactions
    if "status" in df.columns:
        df = df[df["status"].str.lower().isin(["completed", "success", "approved"])].copy()

    return df, children


# ------------------------------------------------------------------ #
#  Build one feature row per child for clustering
# ------------------------------------------------------------------ #

def build_child_features(df, children):
    # basic spending stats per child
    spending_stats = df.groupby("child_id").agg(
        total_spend  = ("amount", "sum"),
        tx_count     = ("transaction_id", "count"),
        avg_tx_value = ("amount", "mean")
    ).reset_index()

    # start with the child's profile info
    child_info = children[["child_id", "age", "balance", "spending_limit"]].copy()
    child_data = child_info.merge(spending_stats, on="child_id", how="left").fillna(0)

    # savings rate = how much of their limit is still in their balance
    # 0 means they spend everything, 1 means they save everything
    child_data["savings_rate"] = (child_data["balance"] / (child_data["spending_limit"] + 1e-9)).clip(0, 1)

    # only keep children who actually have transactions
    children_with_transactions = df["child_id"].unique()
    child_data = child_data[child_data["child_id"].isin(children_with_transactions)].copy()

    # figure out how much each child spends in each category
    category_spending = df.pivot_table(
        index="child_id", columns="category_name",
        values="amount", aggfunc="sum", fill_value=0
    )

    # keep only the top 5 categories to avoid too many columns
    top5_categories = category_spending.sum().sort_values(ascending=False).head(5).index
    category_spending = category_spending[top5_categories]

    # convert to share (what % of their total spending goes to each category)
    category_shares = category_spending.div(category_spending.sum(axis=1), axis=0).fillna(0)
    category_shares.columns = ["share_" + col for col in category_shares.columns]

    # find the dominant (biggest) category for each child and one-hot encode it
    dominant_category = category_shares.idxmax(axis=1).str.replace("share_", "", regex=False)
    dominant_dummies  = pd.get_dummies(dominant_category, prefix="dom")

    # join everything together into one feature table, indexed by child_id
    features = (
        child_data.set_index("child_id")
        .join(category_shares, how="left")
        .join(dominant_dummies, how="left")
        .fillna(0)
    )

    return features


# ------------------------------------------------------------------ #
#  Cluster children using K-Means
# ------------------------------------------------------------------ #

def cluster_children(features, n_clusters="auto"):
    # pick the columns we want to cluster on:
    # age + savings rate (so similar savers group together)
    # + category shares and dominant category (so similar spenders group together)
    cols_to_use = (
        [c for c in ["age", "savings_rate"] if c in features.columns]
        + [c for c in features.columns if c.startswith("share_")]
        + [c for c in features.columns if c.startswith("dom_")]
    )

    X = features[cols_to_use].values
    X_scaled = StandardScaler().fit_transform(X)

    num_children = len(X_scaled)
    if num_children < 4:
        raise ValueError(f"Only {num_children} children found — need at least 4 to cluster")

    # find the best number of clusters automatically using silhouette score
    if n_clusters == "auto":
        best_k   = 2
        best_score = -1
        for k in range(2, min(8, num_children)):
            km    = KMeans(n_clusters=k, random_state=42, n_init=10)
            labels = km.fit_predict(X_scaled)
            score  = silhouette_score(X_scaled, labels)
            print(f"  K={k}  silhouette score={score:.3f}")
            if score > best_score:
                best_score = score
                best_k     = k
        print(f"  Best K = {best_k} with score {best_score:.3f}")
    else:
        best_k = min(n_clusters, num_children - 1)

    # fit the final model
    kmeans = KMeans(n_clusters=best_k, random_state=42, n_init=10)
    features = features.copy()
    features["cluster"] = kmeans.fit_predict(X_scaled)

    return features, kmeans, best_k


# ------------------------------------------------------------------ #
#  Give each cluster a human-readable label
# ------------------------------------------------------------------ #

def label_clusters(features):
    share_cols = [c for c in features.columns if c.startswith("share_")]
    if not share_cols:
        return {}

    cluster_avg = features.groupby("cluster")[share_cols].mean()
    labels = {}
    for cluster_id, row in cluster_avg.iterrows():
        top_category = row.idxmax().replace("share_", "")
        labels[cluster_id] = top_category + " Spenders"

    return labels


# ------------------------------------------------------------------ #
# Collaborative filtering: find merchants peers use
# ------------------------------------------------------------------ #

def get_cf_merchant_suggestions(child_id, category, cluster_id, df_with_clusters, top_n=5):
    # filter to just this category and cluster
    slice_df = df_with_clusters[
        (df_with_clusters["category_name"] == category) &
        (df_with_clusters["cluster"]        == cluster_id)
    ]

    if slice_df.empty:
        return []

    # build a child x merchant spending matrix
    matrix = slice_df.pivot_table(
        index="child_id", columns="merchant_name",
        values="amount", aggfunc="sum", fill_value=0
    )

    if len(matrix) < 2:
        return []

    # normalize each row so we compare spending patterns not raw amounts
    raw       = matrix.values.astype(float)
    row_max   = raw.max(axis=1, keepdims=True)
    normalized = raw / (row_max + 1e-9)

    similarity = cosine_similarity(normalized)
    child_ids  = matrix.index.to_numpy()

    # if this child has no transactions here yet, use the cluster average (cold start)
    if child_id not in child_ids:
        avg_scores  = raw.mean(axis=0)
        avg_price   = slice_df.groupby("merchant_name")["amount"].mean().reindex(matrix.columns).values
        ranked = sorted(zip(matrix.columns, avg_scores, avg_price), key=lambda x: x[1], reverse=True)
        return [(name, float(score), float(price)) for name, score, price in ranked if score > 0][:top_n]

    # find the 5 most similar children and use their spending to suggest merchants
    child_index  = np.where(child_ids == child_id)[0][0]
    similarities = similarity[child_index]

    neighbor_indices = [i for i in np.argsort(similarities)[::-1] if i != child_index][:5]
    neighbor_weights = similarities[neighbor_indices]

    # weighted sum of what neighbors spend at each merchant
    neighbor_spending = raw[neighbor_indices]
    merchant_scores   = (neighbor_weights[:, None] * neighbor_spending).sum(axis=0)

    # penalize merchants this child already goes to a lot
    this_child_spending = raw[child_index]
    merchant_scores     = merchant_scores - 0.5 * this_child_spending

    avg_price = slice_df.groupby("merchant_name")["amount"].mean().reindex(matrix.columns).values

    ranked = sorted(
        zip(matrix.columns, merchant_scores, avg_price),
        key=lambda x: x[1], reverse=True
    )
    return [(name, float(score), float(price)) for name, score, price in ranked if score > 0][:top_n]


# ------------------------------------------------------------------ #
# Turn the suggestions into concrete saving actions
# ------------------------------------------------------------------ #

def build_saving_actions(child_id, goal_amount, goal_category, cluster_id, df_with_clusters):
    actions = []

    child_transactions = df_with_clusters[df_with_clusters["child_id"] == child_id].copy()

    # figure out how many months of data we have
    child_transactions["timestamp"] = pd.to_datetime(child_transactions["timestamp"])
    date_range = child_transactions["timestamp"].max() - child_transactions["timestamp"].min()
    num_months = max(1, date_range.days / 30)

    # monthly spending breakdown
    monthly_by_category = (child_transactions.groupby("category_name")["amount"].sum() / num_months).round(2)
    monthly_by_merchant  = (child_transactions.groupby("merchant_name")["amount"].sum()  / num_months).round(2)

    # ACTION 1: switch to a cheaper merchant in the goal category
    cf_suggestions = get_cf_merchant_suggestions(child_id, goal_category, cluster_id, df_with_clusters)

    current_avg_in_goal_category = (
        child_transactions[child_transactions["category_name"] == goal_category]
        .groupby("merchant_name")["amount"].mean().mean()
    )
    if pd.isna(current_avg_in_goal_category):
        current_avg_in_goal_category = 0

    for merchant_name, cf_score, avg_price in cf_suggestions:
        saving_per_visit  = max(0, current_avg_in_goal_category - avg_price)
        visits_per_month  = max(1, round(monthly_by_category.get(goal_category, 0) / (current_avg_in_goal_category + 1e-9)))
        monthly_saving    = round(saving_per_visit * visits_per_month, 2)

        if monthly_saving > 0:
            months_to_goal = round(goal_amount / monthly_saving, 1)
            actions.append({
                "action_type":    "switch_merchant",
                "category":       goal_category,
                "recommended":    merchant_name,
                "avg_price":      round(avg_price, 2),
                "monthly_saving": monthly_saving,
                "months_to_goal": months_to_goal,
                "message": (
                    f"Switch to {merchant_name} for {goal_category}. "
                    f"Average price is {avg_price:.2f} EGP — "
                    f"saves you ~{monthly_saving:.2f} EGP/month. "
                    f"You'll reach your goal in ~{months_to_goal} months."
                )
            })

    # ACTION 2: spend 20% less in the category they waste most on (not the goal category)
    other_categories = monthly_by_category.drop(goal_category, errors="ignore").sort_values(ascending=False)

    if not other_categories.empty:
        biggest_other_cat     = other_categories.index[0]
        monthly_spend_on_it   = other_categories.iloc[0]
        cut_amount            = round(monthly_spend_on_it * 0.20, 2)
        months_to_goal        = round(goal_amount / cut_amount, 1) if cut_amount > 0 else None

        actions.append({
            "action_type":     "reduce_category",
            "category":        biggest_other_cat,
            "current_monthly": round(monthly_spend_on_it, 2),
            "reduce_by":       cut_amount,
            "monthly_saving":  cut_amount,
            "months_to_goal":  months_to_goal,
            "message": (
                f"You spend ~{monthly_spend_on_it:.2f} EGP/month on {biggest_other_cat}. "
                f"Cut that by 20% (-{cut_amount:.2f} EGP/month) "
                f"and you'll reach your goal in ~{months_to_goal} months."
            )
        })

    # ACTION 3: skip one visit per week to their most-visited merchant
    if not monthly_by_merchant.empty:
        top_merchant   = monthly_by_merchant.idxmax()
        weekly_cost    = round(monthly_by_merchant[top_merchant] / 4, 2)
        months_to_goal = round(goal_amount / weekly_cost, 1) if weekly_cost > 0 else None

        actions.append({
            "action_type":    "skip_visit",
            "merchant":       top_merchant,
            "weekly_cost":    weekly_cost,
            "monthly_saving": round(weekly_cost * 4, 2),
            "months_to_goal": months_to_goal,
            "message": (
                f"Skip one visit per week to {top_merchant} "
                f"(saves ~{weekly_cost:.2f} EGP/week = {weekly_cost * 4:.2f} EGP/month). "
                f"Goal reached in ~{months_to_goal} months."
            )
        })

    # ACTION 4: compare to peers  if this child spends more than similar kids, show the gap
    cluster_children_monthly = (
        df_with_clusters[df_with_clusters["cluster"] == cluster_id]
        .groupby("child_id")["amount"].sum() / num_months
    )
    peer_average       = cluster_children_monthly.mean()
    this_child_monthly = child_transactions["amount"].sum() / num_months
    gap_vs_peers       = round(this_child_monthly - peer_average, 2)

    if gap_vs_peers > 0:
        months_to_goal = round(goal_amount / gap_vs_peers, 1)
        actions.append({
            "action_type":    "peer_benchmark",
            "child_monthly":  round(this_child_monthly, 2),
            "cluster_avg":    round(peer_average, 2),
            "monthly_saving": gap_vs_peers,
            "months_to_goal": months_to_goal,
            "message": (
                f"Kids like you spend ~{peer_average:.2f} EGP/month on average. "
                f"You spend {this_child_monthly:.2f} EGP/month — "
                f"spending like your peers saves {gap_vs_peers:.2f} EGP/month "
                f"and gets you to your goal in ~{months_to_goal} months."
            )
        })

    # return actions sorted from fastest to slowest
    actions.sort(key=lambda a: a.get("months_to_goal") or 9999)
    return actions


# ------------------------------------------------------------------ #
# Train the model 
# ------------------------------------------------------------------ #

def train_model(data_dir=".", n_clusters="auto"):
    print("\nTraining Wally recommendation model...")

    df, children     = load_data(data_dir)
    features         = build_child_features(df, children)
    features, kmeans, best_k = cluster_children(features, n_clusters)

    # attach the cluster label to every transaction row
    cluster_labels_col = features.reset_index()[["child_id", "cluster"]]
    df_with_clusters   = df.merge(cluster_labels_col, on="child_id", how="inner")

    cluster_names = label_clusters(features)

    print(f"\nDone — {best_k} clusters, {len(features)} children, {len(df_with_clusters)} transactions\n")

    # package everything the recommend function will need later
    model = {
        "features":         features,
        "df_with_clusters": df_with_clusters,
        "cluster_names":    cluster_names,
        "kmeans":           kmeans,
        "best_k":           best_k
    }
    return model


# ------------------------------------------------------------------ #
# Get recommendations for one child (called by the app)
# ------------------------------------------------------------------ #

def recommend_for_child(model, child_id, goal_amount, goal_category=None):
    features         = model["features"]
    df_with_clusters = model["df_with_clusters"]
    cluster_names    = model["cluster_names"]

    if child_id not in features.index:
        return {
            "child_id": child_id,
            "error":    "Child not found or has no transactions yet.",
            "actions":  []
        }

    cluster_id    = int(features.loc[child_id, "cluster"])
    cluster_label = cluster_names.get(cluster_id, f"Group {cluster_id}")

    # if no goal category was given, use the category they spend the most on
    if goal_category is None:
        child_tx      = df_with_clusters[df_with_clusters["child_id"] == child_id]
        goal_category = child_tx.groupby("category_name")["amount"].sum().idxmax()

    actions = build_saving_actions(child_id, goal_amount, goal_category, cluster_id, df_with_clusters)

    return {
        "child_id":      child_id,
        "goal_amount":   goal_amount,
        "goal_category": goal_category,
        "cluster":       cluster_id,
        "cluster_label": cluster_label,
        "actions":       actions
    }





