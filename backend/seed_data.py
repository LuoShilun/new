"""Seed script: creates tables, users, and 35+ tickets."""

import random
from datetime import date, datetime, timedelta

from app.database import Base, SessionLocal, engine
from app.models.ticket import Ticket
from app.models.user import User

# --- Users (8) ---
users_data = [
    {"name": "张伟", "email": "zhangwei@example.com", "role": "admin"},
    {"name": "王芳", "email": "wangfang@example.com", "role": "admin"},
    {"name": "李强", "email": "liqiang@example.com", "role": "member"},
    {"name": "赵敏", "email": "zhaomin@example.com", "role": "member"},
    {"name": "刘洋", "email": "liuyang@example.com", "role": "member"},
    {"name": "陈静", "email": "chenjing@example.com", "role": "member"},
    {"name": "周杰", "email": "zhoujie@example.com", "role": "member"},
    {"name": "吴磊", "email": "wulei@example.com", "role": "member"},
]

statuses = ["open", "in_progress", "resolved", "closed"]
priorities = ["low", "medium", "high", "critical"]

ticket_titles = [
    "用户登录页面样式错乱",
    "数据导出功能报错",
    "优化首页加载速度",
    "修复搜索模块分页bug",
    "新增用户角色管理功能",
    "更新系统帮助文档",
    "修复IE浏览器兼容性问题",
    "对接第三方支付接口",
    "优化数据库查询性能",
    "实现消息通知功能",
    "修复文件上传失败问题",
    "重构用户权限模块",
    "添加数据备份机制",
    "优化移动端适配",
    "修复批量删除功能异常",
    "新增工单导出功能",
    "优化日志记录系统",
    "修复图表数据不刷新问题",
    "实现LDAP登录集成",
    "优化表单验证逻辑",
    "修复邮件发送失败bug",
    "新增数据看板功能",
    "优化代码部署流程",
    "修复菜单权限控制缺陷",
    "实现全文检索功能",
    "优化系统启动速度",
    "修复图片裁剪功能异常",
    "新增API限流机制",
    "优化报表生成效率",
    "修复批量导入格式问题",
    "实现消息队列消费端",
    "优化缓存策略",
    "修复用户信息编辑bug",
    "新增操作审计日志",
    "优化搜索排序规则",
    "修复日期选择器样式问题",
]

ticket_descriptions = [
    "需要尽快处理，影响用户正常使用",
    "该功能为P0级别，阻塞后续开发",
    "建议在下个版本中优化",
    "已经和产品经理确认需求",
    "需要数据库团队配合修改",
    "前端部分已经完成，待后端接口",
    "测试环境已验证通过",
    "需要补充单元测试",
    "参考了业界最佳实践",
    "涉及底层架构调整",
]


def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # Check if already seeded
        if db.query(User).count() > 0:
            print("Database already seeded, skipping.")
            return

        # Insert users
        users = []
        for u in users_data:
            user = User(**u)
            db.add(user)
            users.append(user)
        db.flush()
        print(f"Created {len(users)} users")

        # Insert tickets
        today = date.today()
        tickets = []
        for i, title in enumerate(ticket_titles):
            created_days_ago = random.randint(0, 20)
            created_at = datetime.now() - timedelta(days=created_days_ago)
            status = random.choice(statuses)
            # Overdue logic: if status is open/in_progress and due_date is in the past
            due_days = random.randint(-5, 10)
            due_date = today + timedelta(days=due_days) if random.random() > 0.3 else None

            # If ticket is closed/resolved, make sure due_date is not the only reason for overdue
            if status in ("closed", "resolved") and due_date and due_date < today:
                due_date = today - timedelta(days=random.randint(1, 3))

            ticket = Ticket(
                title=title,
                description=random.choice(ticket_descriptions),
                status=status,
                priority=random.choice(priorities),
                assignee_id=random.choice([users[random.randint(1, 7)].id, None]),
                creator_id=users[random.randint(0, 1)].id,
                due_date=due_date,
                created_at=created_at,
                updated_at=created_at + timedelta(hours=random.randint(1, 48)),
            )
            tickets.append(ticket)

        for t in tickets:
            db.add(t)
        db.commit()
        print(f"Created {len(tickets)} tickets")
        print("Seed completed successfully!")

    except Exception as e:
        db.rollback()
        print(f"Seed failed: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed()
