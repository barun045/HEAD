from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime, date
import aiomysql
import json

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MySQL connection pool
pool = None

async def get_db_pool():
    global pool
    if pool is None:
        pool = await aiomysql.create_pool(
            host=os.environ.get('MYSQL_HOST', 'localhost'),
            port=int(os.environ.get('MYSQL_PORT', 3306)),
            user=os.environ.get('MYSQL_USER', 'root'),
            password=os.environ.get('MYSQL_PASSWORD', ''),
            db=os.environ.get('MYSQL_DB', 'erp_system'),
            autocommit=True,
            charset='utf8mb4'
        )
    return pool

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# ==================== MODELS ====================

# HR Models
class Employee(BaseModel):
    id: Optional[int] = None
    first_name: str
    last_name: str
    email: str
    phone: Optional[str] = None
    department: str
    position: str
    salary: float
    hire_date: date
    status: str = "active"

class Attendance(BaseModel):
    id: Optional[int] = None
    employee_id: int
    date: date
    check_in: Optional[str] = None
    check_out: Optional[str] = None
    status: str = "present"

class Leave(BaseModel):
    id: Optional[int] = None
    employee_id: int
    leave_type: str
    start_date: date
    end_date: date
    reason: Optional[str] = None
    status: str = "pending"

# Inventory Models
class Product(BaseModel):
    id: Optional[int] = None
    name: str
    sku: str
    description: Optional[str] = None
    category: str
    unit_price: float
    quantity: int = 0
    reorder_level: int = 10

class Supplier(BaseModel):
    id: Optional[int] = None
    name: str
    contact_person: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None

# Sales & CRM Models
class Customer(BaseModel):
    id: Optional[int] = None
    name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    company: Optional[str] = None
    address: Optional[str] = None
    status: str = "active"

class Order(BaseModel):
    id: Optional[int] = None
    customer_id: int
    order_date: date
    total_amount: float
    status: str = "pending"
    notes: Optional[str] = None

class Invoice(BaseModel):
    id: Optional[int] = None
    order_id: int
    invoice_number: str
    issue_date: date
    due_date: date
    amount: float
    status: str = "unpaid"

# Finance Models
class Account(BaseModel):
    id: Optional[int] = None
    account_name: str
    account_type: str
    balance: float = 0.0
    description: Optional[str] = None

class Transaction(BaseModel):
    id: Optional[int] = None
    account_id: int
    transaction_date: date
    transaction_type: str
    amount: float
    description: Optional[str] = None
    reference: Optional[str] = None

class Expense(BaseModel):
    id: Optional[int] = None
    category: str
    amount: float
    expense_date: date
    description: Optional[str] = None
    status: str = "pending"

# Project Management Models
class Project(BaseModel):
    id: Optional[int] = None
    name: str
    description: Optional[str] = None
    start_date: date
    end_date: Optional[date] = None
    budget: float
    status: str = "active"
    manager_id: Optional[int] = None

class Task(BaseModel):
    id: Optional[int] = None
    project_id: int
    title: str
    description: Optional[str] = None
    assigned_to: Optional[int] = None
    priority: str = "medium"
    status: str = "todo"
    due_date: Optional[date] = None

# ==================== ROUTES ====================

@api_router.get("/")
async def root():
    return {"message": "ERP System API"}

# HR Routes
@api_router.post("/employees", response_model=Employee)
async def create_employee(employee: Employee):
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor() as cur:
            await cur.execute(
                """INSERT INTO employees (first_name, last_name, email, phone, department, 
                   position, salary, hire_date, status) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)""",
                (employee.first_name, employee.last_name, employee.email, employee.phone,
                 employee.department, employee.position, employee.salary, employee.hire_date, employee.status)
            )
            employee.id = cur.lastrowid
    return employee

@api_router.get("/employees", response_model=List[Employee])
async def get_employees():
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor(aiomysql.DictCursor) as cur:
            await cur.execute("SELECT * FROM employees ORDER BY id DESC")
            rows = await cur.fetchall()
    return rows

@api_router.put("/employees/{employee_id}", response_model=Employee)
async def update_employee(employee_id: int, employee: Employee):
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor() as cur:
            await cur.execute(
                """UPDATE employees SET first_name=%s, last_name=%s, email=%s, phone=%s, 
                   department=%s, position=%s, salary=%s, hire_date=%s, status=%s WHERE id=%s""",
                (employee.first_name, employee.last_name, employee.email, employee.phone,
                 employee.department, employee.position, employee.salary, employee.hire_date, 
                 employee.status, employee_id)
            )
    employee.id = employee_id
    return employee

@api_router.delete("/employees/{employee_id}")
async def delete_employee(employee_id: int):
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor() as cur:
            await cur.execute("DELETE FROM employees WHERE id=%s", (employee_id,))
    return {"message": "Employee deleted"}

# Attendance Routes
@api_router.post("/attendance", response_model=Attendance)
async def create_attendance(attendance: Attendance):
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor() as cur:
            await cur.execute(
                """INSERT INTO attendance (employee_id, date, check_in, check_out, status) 
                   VALUES (%s, %s, %s, %s, %s)""",
                (attendance.employee_id, attendance.date, attendance.check_in, 
                 attendance.check_out, attendance.status)
            )
            attendance.id = cur.lastrowid
    return attendance

@api_router.get("/attendance", response_model=List[Attendance])
async def get_attendance():
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor(aiomysql.DictCursor) as cur:
            await cur.execute("SELECT * FROM attendance ORDER BY date DESC LIMIT 100")
            rows = await cur.fetchall()
    return rows

# Leave Routes
@api_router.post("/leaves", response_model=Leave)
async def create_leave(leave: Leave):
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor() as cur:
            await cur.execute(
                """INSERT INTO leaves (employee_id, leave_type, start_date, end_date, reason, status) 
                   VALUES (%s, %s, %s, %s, %s, %s)""",
                (leave.employee_id, leave.leave_type, leave.start_date, leave.end_date, 
                 leave.reason, leave.status)
            )
            leave.id = cur.lastrowid
    return leave

@api_router.get("/leaves", response_model=List[Leave])
async def get_leaves():
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor(aiomysql.DictCursor) as cur:
            await cur.execute("SELECT * FROM leaves ORDER BY start_date DESC")
            rows = await cur.fetchall()
    return rows

@api_router.put("/leaves/{leave_id}", response_model=Leave)
async def update_leave(leave_id: int, leave: Leave):
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor() as cur:
            await cur.execute(
                """UPDATE leaves SET status=%s WHERE id=%s""",
                (leave.status, leave_id)
            )
    leave.id = leave_id
    return leave

# Product Routes
@api_router.post("/products", response_model=Product)
async def create_product(product: Product):
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor() as cur:
            await cur.execute(
                """INSERT INTO products (name, sku, description, category, unit_price, quantity, reorder_level) 
                   VALUES (%s, %s, %s, %s, %s, %s, %s)""",
                (product.name, product.sku, product.description, product.category, 
                 product.unit_price, product.quantity, product.reorder_level)
            )
            product.id = cur.lastrowid
    return product

@api_router.get("/products", response_model=List[Product])
async def get_products():
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor(aiomysql.DictCursor) as cur:
            await cur.execute("SELECT * FROM products ORDER BY id DESC")
            rows = await cur.fetchall()
    return rows

@api_router.put("/products/{product_id}", response_model=Product)
async def update_product(product_id: int, product: Product):
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor() as cur:
            await cur.execute(
                """UPDATE products SET name=%s, sku=%s, description=%s, category=%s, 
                   unit_price=%s, quantity=%s, reorder_level=%s WHERE id=%s""",
                (product.name, product.sku, product.description, product.category, 
                 product.unit_price, product.quantity, product.reorder_level, product_id)
            )
    product.id = product_id
    return product

@api_router.delete("/products/{product_id}")
async def delete_product(product_id: int):
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor() as cur:
            await cur.execute("DELETE FROM products WHERE id=%s", (product_id,))
    return {"message": "Product deleted"}

# Supplier Routes
@api_router.post("/suppliers", response_model=Supplier)
async def create_supplier(supplier: Supplier):
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor() as cur:
            await cur.execute(
                """INSERT INTO suppliers (name, contact_person, email, phone, address) 
                   VALUES (%s, %s, %s, %s, %s)""",
                (supplier.name, supplier.contact_person, supplier.email, supplier.phone, supplier.address)
            )
            supplier.id = cur.lastrowid
    return supplier

@api_router.get("/suppliers", response_model=List[Supplier])
async def get_suppliers():
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor(aiomysql.DictCursor) as cur:
            await cur.execute("SELECT * FROM suppliers ORDER BY id DESC")
            rows = await cur.fetchall()
    return rows

# Customer Routes
@api_router.post("/customers", response_model=Customer)
async def create_customer(customer: Customer):
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor() as cur:
            await cur.execute(
                """INSERT INTO customers (name, email, phone, company, address, status) 
                   VALUES (%s, %s, %s, %s, %s, %s)""",
                (customer.name, customer.email, customer.phone, customer.company, 
                 customer.address, customer.status)
            )
            customer.id = cur.lastrowid
    return customer

@api_router.get("/customers", response_model=List[Customer])
async def get_customers():
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor(aiomysql.DictCursor) as cur:
            await cur.execute("SELECT * FROM customers ORDER BY id DESC")
            rows = await cur.fetchall()
    return rows

@api_router.put("/customers/{customer_id}", response_model=Customer)
async def update_customer(customer_id: int, customer: Customer):
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor() as cur:
            await cur.execute(
                """UPDATE customers SET name=%s, email=%s, phone=%s, company=%s, address=%s, status=%s 
                   WHERE id=%s""",
                (customer.name, customer.email, customer.phone, customer.company, 
                 customer.address, customer.status, customer_id)
            )
    customer.id = customer_id
    return customer

@api_router.delete("/customers/{customer_id}")
async def delete_customer(customer_id: int):
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor() as cur:
            await cur.execute("DELETE FROM customers WHERE id=%s", (customer_id,))
    return {"message": "Customer deleted"}

# Order Routes
@api_router.post("/orders", response_model=Order)
async def create_order(order: Order):
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor() as cur:
            await cur.execute(
                """INSERT INTO orders (customer_id, order_date, total_amount, status, notes) 
                   VALUES (%s, %s, %s, %s, %s)""",
                (order.customer_id, order.order_date, order.total_amount, order.status, order.notes)
            )
            order.id = cur.lastrowid
    return order

@api_router.get("/orders", response_model=List[Order])
async def get_orders():
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor(aiomysql.DictCursor) as cur:
            await cur.execute("SELECT * FROM orders ORDER BY order_date DESC")
            rows = await cur.fetchall()
    return rows

# Invoice Routes
@api_router.post("/invoices", response_model=Invoice)
async def create_invoice(invoice: Invoice):
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor() as cur:
            await cur.execute(
                """INSERT INTO invoices (order_id, invoice_number, issue_date, due_date, amount, status) 
                   VALUES (%s, %s, %s, %s, %s, %s)""",
                (invoice.order_id, invoice.invoice_number, invoice.issue_date, 
                 invoice.due_date, invoice.amount, invoice.status)
            )
            invoice.id = cur.lastrowid
    return invoice

@api_router.get("/invoices", response_model=List[Invoice])
async def get_invoices():
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor(aiomysql.DictCursor) as cur:
            await cur.execute("SELECT * FROM invoices ORDER BY issue_date DESC")
            rows = await cur.fetchall()
    return rows

# Account Routes
@api_router.post("/accounts", response_model=Account)
async def create_account(account: Account):
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor() as cur:
            await cur.execute(
                """INSERT INTO accounts (account_name, account_type, balance, description) 
                   VALUES (%s, %s, %s, %s)""",
                (account.account_name, account.account_type, account.balance, account.description)
            )
            account.id = cur.lastrowid
    return account

@api_router.get("/accounts", response_model=List[Account])
async def get_accounts():
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor(aiomysql.DictCursor) as cur:
            await cur.execute("SELECT * FROM accounts ORDER BY id DESC")
            rows = await cur.fetchall()
    return rows

# Transaction Routes
@api_router.post("/transactions", response_model=Transaction)
async def create_transaction(transaction: Transaction):
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor() as cur:
            await cur.execute(
                """INSERT INTO transactions (account_id, transaction_date, transaction_type, amount, description, reference) 
                   VALUES (%s, %s, %s, %s, %s, %s)""",
                (transaction.account_id, transaction.transaction_date, transaction.transaction_type, 
                 transaction.amount, transaction.description, transaction.reference)
            )
            transaction.id = cur.lastrowid
    return transaction

@api_router.get("/transactions", response_model=List[Transaction])
async def get_transactions():
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor(aiomysql.DictCursor) as cur:
            await cur.execute("SELECT * FROM transactions ORDER BY transaction_date DESC LIMIT 100")
            rows = await cur.fetchall()
    return rows

# Expense Routes
@api_router.post("/expenses", response_model=Expense)
async def create_expense(expense: Expense):
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor() as cur:
            await cur.execute(
                """INSERT INTO expenses (category, amount, expense_date, description, status) 
                   VALUES (%s, %s, %s, %s, %s)""",
                (expense.category, expense.amount, expense.expense_date, expense.description, expense.status)
            )
            expense.id = cur.lastrowid
    return expense

@api_router.get("/expenses", response_model=List[Expense])
async def get_expenses():
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor(aiomysql.DictCursor) as cur:
            await cur.execute("SELECT * FROM expenses ORDER BY expense_date DESC")
            rows = await cur.fetchall()
    return rows

# Project Routes
@api_router.post("/projects", response_model=Project)
async def create_project(project: Project):
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor() as cur:
            await cur.execute(
                """INSERT INTO projects (name, description, start_date, end_date, budget, status, manager_id) 
                   VALUES (%s, %s, %s, %s, %s, %s, %s)""",
                (project.name, project.description, project.start_date, project.end_date, 
                 project.budget, project.status, project.manager_id)
            )
            project.id = cur.lastrowid
    return project

@api_router.get("/projects", response_model=List[Project])
async def get_projects():
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor(aiomysql.DictCursor) as cur:
            await cur.execute("SELECT * FROM projects ORDER BY start_date DESC")
            rows = await cur.fetchall()
    return rows

@api_router.put("/projects/{project_id}", response_model=Project)
async def update_project(project_id: int, project: Project):
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor() as cur:
            await cur.execute(
                """UPDATE projects SET name=%s, description=%s, start_date=%s, end_date=%s, 
                   budget=%s, status=%s, manager_id=%s WHERE id=%s""",
                (project.name, project.description, project.start_date, project.end_date, 
                 project.budget, project.status, project.manager_id, project_id)
            )
    project.id = project_id
    return project

@api_router.delete("/projects/{project_id}")
async def delete_project(project_id: int):
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor() as cur:
            await cur.execute("DELETE FROM projects WHERE id=%s", (project_id,))
    return {"message": "Project deleted"}

# Task Routes
@api_router.post("/tasks", response_model=Task)
async def create_task(task: Task):
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor() as cur:
            await cur.execute(
                """INSERT INTO tasks (project_id, title, description, assigned_to, priority, status, due_date) 
                   VALUES (%s, %s, %s, %s, %s, %s, %s)""",
                (task.project_id, task.title, task.description, task.assigned_to, 
                 task.priority, task.status, task.due_date)
            )
            task.id = cur.lastrowid
    return task

@api_router.get("/tasks", response_model=List[Task])
async def get_tasks():
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor(aiomysql.DictCursor) as cur:
            await cur.execute("SELECT * FROM tasks ORDER BY id DESC")
            rows = await cur.fetchall()
    return rows

@api_router.get("/tasks/project/{project_id}", response_model=List[Task])
async def get_project_tasks(project_id: int):
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor(aiomysql.DictCursor) as cur:
            await cur.execute("SELECT * FROM tasks WHERE project_id=%s ORDER BY due_date", (project_id,))
            rows = await cur.fetchall()
    return rows

@api_router.put("/tasks/{task_id}", response_model=Task)
async def update_task(task_id: int, task: Task):
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor() as cur:
            await cur.execute(
                """UPDATE tasks SET project_id=%s, title=%s, description=%s, assigned_to=%s, 
                   priority=%s, status=%s, due_date=%s WHERE id=%s""",
                (task.project_id, task.title, task.description, task.assigned_to, 
                 task.priority, task.status, task.due_date, task_id)
            )
    task.id = task_id
    return task

@api_router.delete("/tasks/{task_id}")
async def delete_task(task_id: int):
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor() as cur:
            await cur.execute("DELETE FROM tasks WHERE id=%s", (task_id,))
    return {"message": "Task deleted"}

# Dashboard Stats
@api_router.get("/dashboard/stats")
async def get_dashboard_stats():
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        async with conn.cursor(aiomysql.DictCursor) as cur:
            # Get counts
            await cur.execute("SELECT COUNT(*) as count FROM employees WHERE status='active'")
            employee_count = (await cur.fetchone())['count']
            
            await cur.execute("SELECT COUNT(*) as count FROM products")
            product_count = (await cur.fetchone())['count']
            
            await cur.execute("SELECT COUNT(*) as count FROM customers WHERE status='active'")
            customer_count = (await cur.fetchone())['count']
            
            await cur.execute("SELECT COUNT(*) as count FROM projects WHERE status='active'")
            project_count = (await cur.fetchone())['count']
            
            # Get financial stats
            await cur.execute("SELECT COALESCE(SUM(total_amount), 0) as total FROM orders WHERE status='completed'")
            total_sales = (await cur.fetchone())['total']
            
            await cur.execute("SELECT COALESCE(SUM(amount), 0) as total FROM expenses")
            total_expenses = (await cur.fetchone())['total']
    
    return {
        "employees": employee_count,
        "products": product_count,
        "customers": customer_count,
        "projects": project_count,
        "total_sales": float(total_sales),
        "total_expenses": float(total_expenses),
        "net_profit": float(total_sales - total_expenses)
    }

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def startup():
    await get_db_pool()
    logger.info("Database pool created")

@app.on_event("shutdown")
async def shutdown():
    global pool
    if pool:
        pool.close()
        await pool.wait_closed()
    logger.info("Database pool closed")