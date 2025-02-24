from flask import g
import sqlite3

DATABASE_URI = 'database.db'


class DatabaseHelper:
    def __init__(self, db_path="../backend/db.sql"):
        self.db_path = db_path

    def connect(self):
        return sqlite3.connect(self.db_path)
    
    # def get_db(self):
    #     db = getattr(g, 'db', None)
    #     if db is None:
    #         db = g.db = sqlite3.connect(DATABASE_URI)
    #     return db

    def find_user(self, email):
        try:
            db = self.connect()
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
        
    def find_logged_in_user(self, token):
        try:
            db = self.connect()
            cursor = db.execute('select * from loggedinusers where token = ?;', (token,))
            matches = cursor.fetchall()
            cursor.close()

            if len(matches) == 0:
                return None
            
            return matches[0][0] # email
        except Exception as e:
            print(e)
            raise e
        
    def log_in_user(self, email):
        try:
            db = self.connect()
            db.execute('insert into loggedinusers (email) values(?);', (email,))
            db.commit()
            cursor = db.execute('select token from loggedinusers where email = ?;', (email,))
            matches = cursor.fetchall()
            cursor.close()

            return matches[0][0]
        except Exception as e:
            print(e)
            raise e

    def log_out_user(self, email):
        try:
            db = self.connect()
            db.execute('delete from loggedinusers where email = ?;', (email,))
            db.commit()
            return True
        except Exception as e:
            print(e)
            raise e
        
    def sign_up_user(self, user):
        try:
            db = self.connect()
            db.execute('insert into user values(?, ?, ?, ?, ?, ?, ?);', \
                        (user['email'], user['password'], user['firstname'], user['familyname'], \
                        user['gender'], user['city'], user['country']))
            db.commit()
                
            return True
        except Exception as e:
            print(e)
            raise e
        
    def update_password(self, email, newpassword):
        try:
            db = self.connect()
            db.execute('update user set password = ? where email = ?;', (newpassword, email))
            db.commit()
            return True
        except Exception as e:
            print(e)
            raise e

    def get_user_messages(self, email):
        db = self.connect()
        cursor = db.execute('select message from messages where receiver = ?;', (email,))
        matches = cursor.fetchall()
        cursor.close()

        messages = []
        for index in range(len(matches)):
            messages.append(matches[index][0])

        return messages

    def add_message(self, sender, receiver, message):
        try:
            db = self.connect()
            db.execute('insert into messages (sender, receiver, message) values(?, ?, ?);', (sender, receiver, message))
            db.commit()
            return True
        except Exception as e:
            print(e)
            raise e
