import os
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "DFDS.settings")

import django
django.setup()


from django.contrib.auth.hashers import make_password
from management.models import AccountManagement

# 创建一个管理员账户
admin1 = AccountManagement(
    account='admin1@qq.com',
    password=make_password('123456789'),
    username='Admin1',
    is_admin=True,
)

# 保存管理员账户到数据库
admin1.save()

# 创建另一个管理员账户
admin2 = AccountManagement(
    account='admin2@qq.com',
    password=make_password('123456789'),
    username='Admin2',
    is_admin=True,
)

# 保存管理员账户到数据库
admin2.save()
