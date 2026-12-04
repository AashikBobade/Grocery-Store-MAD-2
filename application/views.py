# decorators

from flask import current_app as app, jsonify, request, render_template, send_file
from flask_security import auth_required, roles_required
from werkzeug.security import check_password_hash, generate_password_hash
from flask_restful import marshal, fields
from .models import Category, User, Role, db
from .sec import datastore
import uuid
# from .tasks import say_hello
import flask_excel as excel
from .tasks import create_category_csv, create_product_csv
from celery.result import AsyncResult


@app.get('/')
def main():
    return render_template('index.html')

# @app.get('/say-hello')
# def say_hello_view():
#     res = say_hello.delay()
#     return jsonify({"task_id": res.id})


@app.get('/download-csv-category')
def download_csv():
    res = create_category_csv.delay()
    return jsonify({"task_id": res.id})

@app.get('/download-csv-product')
def download_csv_product():
    res = create_product_csv.delay()
    return jsonify({"task_id": res.id}) 
    

@app.get('/get-csv/<task_id>')
def get_csv(task_id):
    task = AsyncResult(task_id)
    if task.ready():
        file_name = task.result
        return send_file(file_name, as_attachment=True)
    else:
        return jsonify({"message": "Task Not Ready"}), 404
    
@app.get('/get-csv-pro/<task_id>')
def get_csv_pro(task_id):
    task = AsyncResult(task_id)
    if task.ready():
        file_name = task.result
        return send_file(file_name, as_attachment=True)
    else:
        return jsonify({"message": "Task Not Ready"}), 404


@app.get('/admin')
@auth_required("token")
@roles_required("admin")
def admin():
    return "Hello admin"

@app.get('/activate/manager/<int:manager_id>')
@auth_required("token")
@roles_required("admin")
def activate_manager(manager_id):
    manager=User.query.get(manager_id)
    if not manager or "manager" not in manager.roles:
        return jsonify({"message": "Manager not found"}),404
    
    manager.active=True
    db.session.commit()
    return jsonify({"message":"User Activated"})

@app.post('/user-login')
def user_login():
    data=request.get_json()
    email=data.get('email')
    if not email:
        return jsonify({"message":"email not provided"}), 400
    
    user=datastore.find_user(email=email)

    if not user:
        return jsonify({"message":"User Not Found"}), 404
    
    if check_password_hash(user.password,data.get("password")):
        return jsonify({"token": user.get_auth_token(), "email": user.email, "role": user.roles[0].name})
    else:
        return jsonify({"message":"Wrong Password"}), 400
    
user_fields={
    "user_id":fields.Integer,
    "email":fields.String,
    "active":fields.Boolean
}

@app.get('/users')
@auth_required("token")
@roles_required("admin")
def all_users():
    users = User.query.all()
    if len(users) == 0:
        return jsonify({"message": "No User Found"}), 404
    return marshal(users, user_fields)

@app.get('/category/<int:cat_id>/approve')
@auth_required("token")
@roles_required("admin")
def approve_category(cat_id):
    category=Category.query.get(cat_id)
    if not category:
        return jsonify({"message": "Category not found"}), 404
    category.is_approved=True
    db.session.commit()
    return jsonify({"message": "Category Approved"})

@app.post('/register')
def register_user():
    data = request.get_json()
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')
    role = data.get('role')
    if not username or not email or not password or not role:
        return jsonify({"message": "Fill in all the fields"}), 400
    user = datastore.find_user(email = email)
    if user:
        return jsonify({"message": "This email has an user already"}), 400
    active = True if role == 'user' else False
    user_role = Role.query.filter_by(name=role).first()
    if not user_role:
        return jsonify({"message": "Invalid role"}), 400
    new_user = User(
        username=username,
        email=email,
        password=generate_password_hash(password),
        active=active,
        fs_uniquifier=str(uuid.uuid4()),
        roles=[user_role]
    )
    db.session.add(new_user)
    db.session.commit()

    return jsonify({"message": "Registration Successful"}), 201