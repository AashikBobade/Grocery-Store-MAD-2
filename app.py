from flask import Flask
from application.models import db, User, Role
from flask_security import SQLAlchemyUserDatastore, Security
from config import DevelopmentConfig
from application.resources import api
from application.sec import datastore
from application.worker import celery_init_app
import flask_excel as excel
from celery.schedules import crontab
from application.tasks import daily_reminder, monthly_report
from application.instances import cache

def create_app():
    app = Flask(__name__)
    app.config.from_object(DevelopmentConfig)
    db.init_app(app)
    api.init_app(app)
    excel.init_excel(app)
    app.security = Security(app, datastore)
    cache.init_app(app)
    with app.app_context():
        import application.views

    return app
 
app=create_app()
celery_app = celery_init_app(app)

@celery_app.on_after_configure.connect
def send_email(sender, **kwargs):
    sender.add_periodic_task(
        crontab(hour=16, minute=12, day_of_week=3),
        daily_reminder.s('admin@gmail.com', 'Daily Reminder'),
    )

    sender.add_periodic_task(
        crontab(hour=17, minute=00, day_of_month=1),
        monthly_report.s('admin@gmail.com', 'Monthly Report'),
    )


    
if __name__=='__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True)