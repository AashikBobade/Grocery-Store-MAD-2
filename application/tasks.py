import csv
from celery import shared_task
from application.models import Category, Product, Checkout, User, db, Role
import flask_excel as excel
from .mail_service import send_email
from sqlalchemy import func
from pyexcel import get_sheet
from jinja2 import Template, Environment, FileSystemLoader
from sqlalchemy import extract
from datetime import datetime

@shared_task(ignore_result=False)
def create_category_csv():
    category=Category.query.with_entities(Category.cat_id, Category.cat_name, Category.description).all()
    csv_output = excel.make_response_from_query_sets(category, ["cat_id", "cat_name", "description"], "csv")
    file_name="categories.csv"

    with open(file_name, 'wb') as f:
        f.write(csv_output.data)

    return file_name

@shared_task(ignore_result=False)
def create_product_csv():
    product=Product.query.with_entities(Product.pro_id, Product.pro_name, Product.rate, Product.doe, Product.quantity).all()
    csv_output = excel.make_response_from_query_sets(product, ["pro_id", "pro_name", "rate", "doe", "quantity"], "csv")
    file_name="products.csv"

    with open(file_name, 'wb') as f:
        f.write(csv_output.data)

    return file_name


@shared_task(ignore_result=True)
def daily_reminder(to, subject):
    users = User.query.filter(User.roles.any(name='user')).all()
    for user in users:
        with open('application/test.html', 'r') as f:
            template = Template(f.read())
            send_email(user.email, subject, template.render(username=user.username))
    return "OK"


@shared_task(ignore_result=True)
def monthly_report(to, subject):
    # Get the current month and year
    current_month = datetime.now().month
    current_year = datetime.now().year

    # Fetch all users
    users = User.query.filter(User.roles.any(name='user')).all()

    for user in users:
        # Fetch all checkout records for the current user for the current month
        checkouts = Checkout.query.filter(
            Checkout.user_id == user.user_id,
            extract('month', Checkout.timestamp) == current_month,
            extract('year', Checkout.timestamp) == current_year
        ).all()

        # Prepare the report for the current user
        report = {
            'username': user.username,
            'email': user.email,
            'total_quantity': sum(checkout.total_quantity for checkout in checkouts),
            'total_price': sum(checkout.total_price for checkout in checkouts),
            'purchased_items': [checkout.purchased_items for checkout in checkouts]
        }


        with open('application/monthly_report.html', 'r') as f:
            template = Template(f.read())

        # Render the template with the report data
        output = template.render(report=report)

        # Send the report to the user
        send_email(user.email, subject, output)

    return "OK"