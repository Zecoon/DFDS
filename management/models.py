from django.db import models
from django.templatetags.static import static


class FaultManagement(models.Model):        # 故障管理模型
    fault_id = models.AutoField(primary_key=True)
    fault_name = models.CharField(max_length=45)
    fault_reason = models.CharField(max_length=10000)

    class Meta:
        db_table = 'fault_management'


class AccountManagement(models.Model):
    account_id = models.AutoField(primary_key=True)
    account = models.CharField(max_length=45, unique=True)
    created = models.DateField(auto_now_add=True)
    last_login = models.DateTimeField(null=True, blank=True)
    password = models.CharField(max_length=1000)
    username = models.CharField(max_length=45, default='路人甲')
    address = models.CharField(max_length=255, null=True, blank=True)
    phone_number = models.CharField(max_length=20, null=True, blank=True)
    introduction = models.TextField(null=True, blank=True)
    avatar = models.ImageField(upload_to='avatars/', null=True, blank=True)
    is_admin = models.BooleanField(default=False)

    def avatar_url(self):
        if self.avatar and hasattr(self.avatar, 'url'):
            return self.avatar.url
        else:
            return static('picture/user.jpg')  # 或者其他默认的图片的 URL

    class Meta:
        db_table = 'account_management'


class LogEntry(models.Model):  # 日志管理
    log_id = models.AutoField(primary_key=True)  # 主键字段
    created = models.DateTimeField(auto_now_add=True)
    level = models.CharField(max_length=10)
    message = models.TextField()
    path = models.CharField(max_length=100)
    function = models.CharField(max_length=100)
    ip = models.CharField(max_length=40)  # IP地址字段
    user_agent = models.TextField()  # User-Agent字段

    class Meta:
        db_table = 'log_entry'
