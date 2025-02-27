from flask import g
import sqlite3

DATABASE_FILE = 'database.db'
SCHEMA_FILE = 'schema.sql'

def init_db():
    db = get_db()
    cursor = db.cursor()

    with open(SCHEMA_FILE, 'r') as f:
        cursor.executescript(f.read())
    
    db.commit()
    db.close()

def get_db():
    db = getattr(g, 'db', None)
    if db is None:
        db = g.db = sqlite3.connect(DATABASE_FILE)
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

def get_user_messages(email):
    db = get_db()
    cursor = db.execute('select message from messages where receiver = ?;', (email,))
    matches = cursor.fetchall()
    cursor.close()

    messages = []
    for row in matches:
       print("Row length:", len(row), row)
       messages.append({
            'writer': email,
            'content': row[0]
        })

    return messages

def add_message(sender, receiver, message):
    try:
        db = get_db()
        print(f"Inserting message: sender={sender}, receiver={receiver}, message={message}")
        db.execute('INSERT INTO messages (sender, receiver, message) VALUES(?, ?, ?);', (sender, receiver, message))
        db.commit()
        return True
    except Exception as e:
        print("Error in add_message:", e)
        raise e

