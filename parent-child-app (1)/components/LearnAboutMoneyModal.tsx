"use client"

export default function LearnAboutMoneyModal({ onClose }) {
  const tips = [
    {
      title: "What is Saving?",
      description: "Saving means putting money aside for future use instead of spending it right away.",
      icon: "🏦",
    },
    {
      title: "What is Spending?",
      description: "Spending is using your money to buy things or services you want or need.",
      icon: "🛍️",
    },
    {
      title: "Why Budgeting Matters",
      description: "Budgeting helps you plan how to use your money wisely and reach your goals.",
      icon: "📊",
    },
    {
      title: "Needs vs Wants",
      description: "Needs are essentials (food, school), while wants are things you'd like but don't need to survive.",
      icon: "❓",
    },
    {
      title: "Smart Money Tips",
      description: "✓ Don't spend without thinking\n✓ Track your spending\n✓ Save for goals\n✓ Ask before big purchases",
      icon: "💡",
    },
  ]

  return (
    <div className="fixed inset-0 bg-white/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto shadow-lg">
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Learn About Money</h2>
          <p className="text-sm text-gray-600 mt-1">Simple money tips for kids</p>
        </div>

        {/* Tips */}
        <div className="space-y-3 mb-6">
          {tips.map((tip, idx) => (
            <div key={idx} className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-4 border-l-4" style={{ borderColor: "#0052CC" }}>
              <div className="flex items-start gap-3">
                <span className="text-3xl">{tip.icon}</span>
                <div className="flex-1">
                  <h3 className="font-bold text-gray-800 mb-1">{tip.title}</h3>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">{tip.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Button */}
        <button
          onClick={onClose}
          className="w-full py-3 rounded-xl font-semibold text-white transition-colors hover:shadow-lg"
          style={{ backgroundColor: "#00A86B" }}
        >
          Got It!
        </button>
      </div>
    </div>
  )
}
