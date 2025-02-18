from flask import g
import sqlite3
import re

DATABASE_URI = 'database.db'
email_pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'

def result(success: bool, message: str, data) -> dict:
    return {
        'success': success,
        'message': message,
        'data': data
    }

def get_db():
    db = getattr(g, 'db', None)
    if db is None:
        db = g.db = sqlite3.connect(DATABASE_URI)
    return db

def find_user(email):
    try:
        db = get_db()
        cursor = db.execute('select * from user where email = ?;', (email,))
        matches = cursor.fetchall()
        cursor.close()

        if len(matches) == 0:
            return None
        else:
            return {
                'email': matches[0][0],
                'password': matches[0][1],
                'firstname': matches[0][2],
                'familyname': matches[0][3],
                'gender': matches[0][4],
                'city': matches[0][5],
                'country': matches[0][6]
            }
    except Exception as e:
        print(e)
        raise e
    
def find_logged_in_user(token):
    try:
        db = get_db()
        cursor = db.execute('select * from loggedinusers where token = ?;', (token,))
        matches = cursor.fetchall()
        cursor.close()

        if len(matches) == 0:
            return None
        
        return matches[0][0] # email
    except Exception as e:
        print(e)
        raise e
    
def log_in_user(email):
    try:
        db = get_db()
        db.execute('insert into loggedinusers (email) values(?);', (email,))
        db.commit()
        cursor = db.execute('select token from loggedinusers where email = ?;', (email,))
        matches = cursor.fetchall()
        cursor.close()

        return matches[0][0]
    except Exception as e:
        print(e)
        raise e

def log_out_user(email):
    try:
        db = get_db()
        db.execute('delete from loggedinusers where email = ?;', (email,))
        db.commit()
        return True
    except Exception as e:
        print(e)
        raise e
    
def sign_up_user(user):
    try:
        db = get_db()
        db.execute('insert into user values(?, ?, ?, ?, ?, ?, ?);', \
                    (user['email'], user['password'], user['firstname'], user['familyname'], \
                    user['gender'], user['city'], user['country']))
        db.commit()
            
        return True
    except Exception as e:
        print(e)
        raise e
    
def update_password(email, newpassword):
    try:
        db = get_db()
        db.execute('update user set password = ? where email = ?;', (newpassword, email))
        db.commit()
        return True
    except Exception as e:
        print(e)
        raise e
    
def get_user_messages_by_token(token):
    try:
        if token is None:
            return result(False, "Token can not be empty", {})
        
        db = get_db()
        cursor = db.execute('select email from loggedinusers where token = ?;', (token,))
        matches = cursor.fetchall()
        cursor.close()

        if len(matches) == 0:
            return result(False, "Invalid token", {})
        
        email = matches[0][0]
        
        cursor = db.execute('select message from messages where email = ?;', (email,))
        matches = cursor.fetchall()
        cursor.close()

        messages = []
        for index in range(len(matches)):
            messages.append(matches[index][0])
        
        return result(True, "User messages retrieved", messages)
    except Exception as e:
        print(e)
        raise e
    
def get_user_messages_by_email(token, email):
    try:
        if token is None or email is None:
            return result(False, "Token or email can not be empty", {})
        
        if not re.match(email_pattern, email):
            return result(False, "Invalid email", {})
        
        db = get_db()
        cursor = db.execute('select token from loggedinusers where token = ?;', (token,))
        matches = cursor.fetchall()
        cursor.close()

        if len(matches) == 0:
            return result(False, "Invalid token", {})
        
        cursor = db.execute('select email from user where email = ?;', (email,))
        matches = cursor.fetchall()
        cursor.close()

        if len(matches) == 0:
            return result(False, "User not found", {})
        
        cursor = db.execute('select message from messages where email = ?;', (email,))
        matches = cursor.fetchall()
        cursor.close()

        messages = []
        for index in range(len(matches)):
            messages.append(matches[index][0])
        
        return result(True, "User messages retrieved", messages)
    except Exception as e:
        print(e)
        raise e
    
def post_message(token, message, email):
    try:
        if token is None or email is None or message is None:
            return result(False, "Token, email or message can not be empty", {})
        
        if not re.match(email_pattern, email):
            return result(False, "Invalid email", {})
        
        if len(message) == 0:
            return result(False, "Empty message not allowed", {})

        db = get_db()
        cursor = db.execute('select token from loggedinusers where token = ?;', (token,))
        matches = cursor.fetchall()
        cursor.close()

        if len(matches) == 0:
            return result(False, "Invalid token", {})
        
        cursor = db.execute('select email from user where email = ?;', (email,))
        matches = cursor.fetchall()
        cursor.close()

        if len(matches) == 0:
            return result(False, "User not found", {})
        
        db.execute('insert into messages (email, message) values(?, ?);', (email, message))
        db.commit()
        
        return result(True, "Message posted", {})
    except Exception as e:
        print(e)
        raise e
