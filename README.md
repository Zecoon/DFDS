# DFDS - 分布式系统故障预测系统 v4.0

基于 Django + XGBoost 的分布式系统故障诊断与预测平台，支持模型训练、故障检测和可视化分析。

## 功能概览

- **用户管理** — 注册、登录、密码找回、个人信息管理
- **故障管理** — 故障类型的增删改查
- **模型训练** — 上传训练数据，使用 XGBoost 训练故障分类模型
- **故障检测** — 上传测试数据，自动预测故障类型
- **可视化分析** — 特征重要性排序、箱线图、预测结果统计
- **系统日志** — 自动记录操作日志

## 技术栈

| 类别 | 技术 |
|------|------|
| 后端框架 | Django 4.1 |
| 数据库 | SQLite（开箱即用） |
| 机器学习 | XGBoost、scikit-learn |
| 数据处理 | pandas、NumPy |
| 前端 | Bootstrap 5、jQuery、Font Awesome |

## 快速开始

### 1. 克隆项目

```bash
git clone https://github.com/Zecoon/DFDS.git
cd DFDS
```

### 2. 安装依赖

```bash
pip install -r requirements.txt
```

或者使用 Conda：

```bash
conda env create -f environment.yaml
conda activate DFDS
```

### 3. 初始化数据库

```bash
python manage.py migrate
```

### 4. 创建管理员账号（可选）

```bash
python add_admin.py
```

这将创建两个管理员账号：

| 邮箱 | 密码 |
|------|------|
| admin1@qq.com | 123456789 |
| admin2@qq.com | 123456789 |

### 5. 启动服务

```bash
python manage.py runserver
```

打开浏览器访问 http://127.0.0.1:8000/

## 项目结构

```
DFDS/
├── DFDS/                   # Django 项目配置
│   ├── settings.py         # 项目设置
│   ├── urls.py             # 根路由
│   └── views.py            # 登录视图
├── management/             # 管理模块（账户、故障、日志）
│   ├── models.py           # 数据模型
│   ├── views.py            # 视图函数
│   └── urls.py             # 路由配置
├── troubleshooting/        # 故障诊断模块（模型训练、检测、可视化）
│   ├── models.py           # 数据模型
│   ├── views.py            # 视图函数
│   └── urls.py             # 路由配置
├── templates/              # HTML 模板
├── static/                 # 静态资源（CSS、JS、字体）
├── media/                  # 用户上传文件
│   └── myData/             # 训练数据和预训练模型
├── manage.py               # Django 管理脚本
├── add_admin.py            # 管理员创建脚本
├── requirements.txt        # pip 依赖
└── environment.yaml        # Conda 环境配置
```

## 页面截图

| 页面 | 说明 |
|------|------|
| `/` | 登录页面 |
| `/management/sign_up/` | 注册页面 |
| `/management/fault_management/` | 故障管理（管理员） |
| `/management/account_management/` | 账户管理（管理员） |
| `/troubleshooting/model_train/` | 模型训练 |
| `/troubleshooting/fault_detection/` | 故障检测 |
| `/troubleshooting/fault_visualization/` | 可视化分析 |

## 使用流程

1. **注册/登录** — 使用邮箱注册账号或用管理员账号登录
2. **上传训练数据** — 在「模型训练」页面上传 CSV 格式的训练数据
3. **训练模型** — 选择特征列和标签列，点击训练
4. **故障检测** — 在「故障检测」页面上传待检测数据，选择已训练的模型进行预测
5. **查看结果** — 在「可视化分析」页面查看预测结果、特征重要性和统计图表

## License

MIT
