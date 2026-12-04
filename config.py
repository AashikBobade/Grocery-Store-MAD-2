class Config(object):
    DEBUG=False
    TESTING=False


class DevelopmentConfig(Config):
    #config
    DEBUG=True
    SQLALCHEMY_DATABASE_URI = "sqlite:///grocery.sqlite3"
    SQLALCHEMY_TRACK_MODIFICATIONS=False

    #security
    SECRET_KEY = "thisissecter"
    SECURITY_PASSWORD_SALT = "thisissaltt"
    WTF_CSRF_ENABLED = False
    SECURITY_TOKEN_AUTHENTICATION_HEADER = 'Authentication-Token'
    CACHE_TYPE = "RedisCache"
    CACHE_REDIS_HOST = "localhost"
    CACHE_REDIS_PORT = 6379
    CACHE_REDIS_DB = 3