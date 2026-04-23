from django.db import models
from django.contrib.auth.hashers import make_password, check_password

class Parent(models.Model):
    name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    phoneNumber = models.CharField(max_length=20)
    password_hash = models.TextField()
    address = models.TextField()
    date_joined = models.DateTimeField(auto_now_add=True)

    def set_password(self, raw_password):
        self.password_hash = make_password(raw_password)

    def check_password(self, raw_password):
        if check_password(raw_password, self.password_hash):
            return True
        return self.password_hash == raw_password

    def __str__(self):
        return self.name


class Child(models.Model):
    parent = models.ForeignKey(Parent, on_delete=models.CASCADE, related_name='children')
    firstname = models.CharField(max_length=100)
    age = models.IntegerField()
    gender = models.CharField(max_length=10)
    username = models.CharField(max_length=100, unique=True)
    password_hash = models.TextField(default='')
    balance = models.FloatField(default=0)
    spending_limit = models.FloatField()
    created_at = models.DateTimeField(auto_now_add=True)

    def set_password(self, raw_password):
        self.password_hash = make_password(raw_password)

    def check_password(self, raw_password):
        if check_password(raw_password, self.password_hash):
            return True
        return self.password_hash == raw_password

    def __str__(self):
        return self.firstname