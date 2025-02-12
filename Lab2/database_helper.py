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

def sign_in(email, password):
    try:
        if email is None or password is None:
            return result(False, "Fields can not be empty", {})
        
        if not re.match(email_pattern, email) or len(password) < 8:
            return result(False, "Invalid email or password", {})
        
        db = get_db()
        cursor = db.execute('select email from user where email = ? and password = ?;', (email, password))
        matches = cursor.fetchall()
        cursor.close()

        if len(matches) == 0:
            return result(False, "Wrong email or password", {})
        
        db.execute('insert into loggedinusers (email) values(?);', (email,))
        db.commit()
        cursor = db.execute('select token from loggedinusers where email = ?;', (email,))
        matches = cursor.fetchall()
        cursor.close()

        return result(True, "Successfully signed in", matches[0][0])
    except Exception as e:
        print(e)
        raise e

def sign_up(email, password, firstname, familyname, gender, city, country):
    try:
        if email is None or password is None or firstname is None or familyname is None or gender is None or city is None or country is None:
            return result(False, "Fields can not be empty", {})
        
        if not re.match(email_pattern, email) or len(password) < 8:
            return result(False, "Invalid email or password", {})
        
        # if len(firstname) == 0 or len(familyname) == 0 or len(gender) == 0 or len(city) == 0 or len(country) == 0:
        #     return result(False, "Fields can not be empty", {})
        
        db = get_db()
        cursor = db.execute('select * from user where email = ?;', (email,))
        matches = cursor.fetchall()
        cursor.close()

        if len(matches) > 0:
            return result(False, "User already exists", {})
        
        db.execute('insert into user values(?, ?, ?, ?, ?, ?, ?);', \
                (email, password, firstname, familyname, gender, city, country))
        db.commit()
        
        return result(True, "Successfully signed up", {})
    except Exception as e:
        print(e)
        raise e

def sign_out(token):
    try:
        if token is None:
            return result(False, "Token can not be empty", {})
        
        db = get_db()
        cursor = db.execute('select * from loggedinusers where token = ?;', (token,))
        matches = cursor.fetchall()
        cursor.close()

        if len(matches) == 0:
            return result(False, "Invalid token", {})
        
        email = matches[0][0]

        db.execute('delete from loggedinusers where email = ?;', (email,))
        db.commit()

        return result(True, "Successfully signed out", {})
    except Exception as e:
        print(e)
        raise e

def change_password(token, oldpassword, newpassword):
    try:
        if token is None or oldpassword is None or newpassword is None:
            return result(False, "No field can be empty", {})
        
        if len(newpassword) < 8:
            return result(False, "Invalid new password", {})
        
        db = get_db()
        cursor = db.execute('select user.email, user.password from user join loggedinusers on user.email = loggedinusers.email where loggedinusers.token = ?;', (token,))
        matches = cursor.fetchall()
        cursor.close()

        if len(matches) == 0:
            return result(False, "Invalid token", {})
        
        password = matches[0][1]
        if password != oldpassword:
            return result(False, "Incorrect old password", {})
        
        email = matches[0][0]
        db.execute('update user set password = ? where email = ?;', (newpassword, email))
        db.commit()
        
        return result(True, "Successfully changed password", {})
    except Exception as e:
        print(e)
        raise e
    
def get_user_data_by_token(token):
    try:
        if token is None:
            return result(False, "Token can not be empty", {})
        
        db = get_db()
        cursor = db.execute('select user.* from user join loggedinusers on user.email = loggedinusers.email where loggedinusers.token = ?;', (token,))
        matches = cursor.fetchall()
        cursor.close()

        if len(matches) == 0:
            return result(False, "Invalid token", {})
        
        data = {
            'email': matches[0][0],
            'firstname': matches[0][2],
            'familyname': matches[0][3],
            'gender': matches[0][4],
            'city': matches[0][5],
            'country': matches[0][6]
        }

        return result(True, "Successfully retrived user information", data)
    except Exception as e:
        print(e)
        raise e

def get_user_data_by_email(token, email):
    try:
        if token is None or email is None:
            return result(False, "Token or email can not be empty", {})
        
        if not re.match(email_pattern, email):
            return result(False, str(email), {})
        
        db = get_db()
        cursor = db.execute('select token from loggedinusers where token = ?;', (token,))
        matches = cursor.fetchall()
        cursor.close()

        if len(matches) == 0:
            return result(False, "Invalid token", {})
        
        cursor = db.execute('select * from user where email = ?;', (email,))
        matches = cursor.fetchall()
        cursor.close()

        if len(matches) == 0:
            return result(False, "User not found", {})
        
        data = {
            'email': matches[0][0],
            'firstname': matches[0][2],
            'familyname': matches[0][3],
            'gender': matches[0][4],
            'city': matches[0][5],
            'country': matches[0][6]
        }

        return result(True, "Successfully retrived user information", data)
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
