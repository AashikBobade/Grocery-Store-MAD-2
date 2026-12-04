# Models

from flask_sqlalchemy import SQLAlchemy
from flask_security import UserMixin, RoleMixin
from sqlalchemy.dialects.postgresql import JSON
from sqlalchemy.sql import func

db = SQLAlchemy()

class RolesUsers(db.Model):
    __tablename__ = 'roles_users'
    id = db.Column(db.Integer(), primary_key=True)
    user_id = db.Column('user_id', db.Integer(), db.ForeignKey('user.user_id'))
    role_id = db.Column('role_id', db.Integer(), db.ForeignKey('role.role_id'))

class User(db.Model, UserMixin):
    __tablename__='user'
    user_id=db.Column(db.Integer, primary_key=True)
    username=db.Column(db.String, unique=False)
    email=db.Column(db.String, unique=True)
    password=db.Column(db.String)
    active = db.Column(db.Boolean())
    fs_uniquifier = db.Column(db.String(255),unique=True, nullable=False)
    roles = db.relationship('Role', secondary='roles_users', backref=db.backref('users',lazy='dynamic'))
    category = db.relationship('Category', backref='creator')
    # def get_id(self):
    #     return str(self.user_id)

class Role(db.Model, RoleMixin):
    __tablename__='role'
    role_id=db.Column(db.Integer, primary_key=True)
    name=db.Column(db.String, unique=True)
    
class Category(db.Model):
    __tablename__='category'
    cat_id=db.Column(db.Integer, autoincrement=True, primary_key=True)
    cat_name=db.Column(db.String, nullable=False, unique=True)
    description=db.Column(db.String, nullable=False)
    creator_id = db.Column(db.Integer, db.ForeignKey('user.user_id'), nullable=False)
    is_approved = db.Column(db.Boolean(), default=False)
    products=db.relationship('Product',backref='category',lazy=True)
    # def __repr__(self):
    #     return f"cat(cat_id={self.cat_id}, cat_name='{self.cat_name}')"

    # def __str__(self):
    #     return self.cat_name

class Product(db.Model):
    __tablename__='product'
    pro_id=db.Column(db.Integer, autoincrement=True, primary_key=True)
    pro_name=db.Column(db.String, nullable=False)
    rate=db.Column(db.Integer, nullable=False)
    unit=db.Column(db.String, nullable=False)
    doe=db.Column(db.String, nullable=False)
    quantity=db.Column(db.Integer, nullable=False)
    cat_id=db.Column(db.Integer, db.ForeignKey('category.cat_id'), nullable=False)
    # def __repr__(self):
    #     return f"pro(pro_id={self.pro_id}, pro_name='{self.pro_name}')"

    # def __str__(self):
    #     return self.pro_name

class Cart(db.Model):
    __tablename__='cart'
    cart_id=db.Column(db.Integer, autoincrement=True, primary_key=True)
    user_id=db.Column(db.Integer, db.ForeignKey('user.user_id'), nullable=False)
    pro_id=db.Column(db.Integer, db.ForeignKey('product.pro_id'), nullable=False)
    quantity=db.Column(db.Integer, nullable=False)
    total_price=db.Column(db.Float, nullable=False)
    user = db.relationship('User', backref='user',lazy=True)
    product = db.relationship('Product', backref='product',lazy=True)

class Checkout(db.Model):
    __tablename__ = 'checkout'
    checkout_id = db.Column(db.Integer, autoincrement=True, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.user_id'), nullable=False)
    total_quantity = db.Column(db.Integer, nullable=False)
    total_price = db.Column(db.Float, nullable=False)
    purchased_items = db.Column(JSON)
    timestamp = db.Column(db.DateTime, server_default=func.now())