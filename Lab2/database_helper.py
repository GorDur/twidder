from flask import g
import sqlite3

DATABASE_URI = 'database.db'

def result(success: bool, message: str, data: dict) -> dict:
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
        db = get_db()
        cursor = db.execute('select email from user where email = ? and password = ?;', (email, password))
        matches = cursor.fetchall()
        cursor.close()

        if len(matches) == 0:
            return result(False, "Invalid email or password", {})
        
        db.execute('insert into loggedinusers (email) values(?);', (email,))
        db.commit()
        cursor = db.execute('select token from loggedinusers where email = ?;', (email,))
        matches = cursor.fetchone()
        cursor.close()

        return result(True, "Successfully signed in", { 'token': matches[0][0] })
    except Exception as e:
        print(e)
        raise e

def sign_up(email, password, firstname, familyname, gender, city, country):
    try:
        db = get_db()
        cursor = db.execute('select * from user where email = ?', (email,))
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




