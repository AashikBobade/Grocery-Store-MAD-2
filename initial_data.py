from app import app
from application.sec import datastore
from application.models import db, Role
from flask_security import hash_password
from werkzeug.security import generate_password_hash

with app.app_context():
    db.create_all()
    datastore.find_or_create_role(name="admin") 
    datastore.find_or_create_role(name="manager")
    datastore.find_or_create_role(name="user")
    db.session.commit()
    if not datastore.find_user(email="admin@gmail.com"):
        datastore.create_user(email="admin@gmail.com", username="admin", password=generate_password_hash("admin"), roles=["admin"])
    if not datastore.find_user(email="manager@gmail.com"):
        datastore.create_user(email="manager@gmail.com", username="manager", password=generate_password_hash("manager"), roles=["manager"],active=False)
    if not datastore.find_user(email="manager1@gmail.com"):
        datastore.create_user(email="manager1@gmail.com", username="manager1", password=generate_password_hash("manager1"), roles=["manager"],active=False)
    if not datastore.find_user(email="user1@gmail.com"):
        datastore.create_user(email="user1@gmail.com", username="user1", password=generate_password_hash("user1"), roles=["user"])
    if not datastore.find_user(email="aashik@gmail.com"):
        datastore.create_user(email="aashik@gmail.com", username="aashik", password=generate_password_hash("aashik"), roles=["user"])
    
    db.session.commit()


# # run these later

# admin=Role(name='admin')
# db.session.add(admin)

# man=Role(name='manager1')
# db.session.add(man)

# user=Role(name='user')
# db.session.add(user)
# try:
#     db.session.commit()
# except:
#     pass