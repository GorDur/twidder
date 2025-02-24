# !source ../venv/bin/activate - to set python virtual environment
# !deactivate - to unset

# to reset db, delete 'database.db' and then
# !sqlite3 database.db < schema.sql - to create new db

from flask import Flask, request, jsonify, render_template
from database_helper import DatabaseHelper as database_helper
import re
import os
app = Flask(__name__, template_folder="../templates", static_folder="../static")

email_pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'

def response(success: bool, message: str, data = {}) -> dict:
    return {
        'success': success,
        'message': message,
        'data': data
    }

@app.route('/sign_in', methods=['POST'], endpoint='sign_in')
def sign_in():
    try:
        data = request.get_json()
        if data is not None:
            email = data['username']
            password = data['password']
            if email is None or password is None:
                return jsonify(response(False, "Fields can not be empty")), 200
            
            if (not re.match(email_pattern, email)) or len(password) < 8:
                return jsonify(response(False, "Invalid email or password")), 200
            
            user = database_helper.find_user(email)

            if user is None:
                return jsonify(response(False, "User not found")), 200
            
            if user['password'] != password:
                return jsonify(response(False, "Wrong password")), 200
            
            token = database_helper.log_in_user(email)
            
            return jsonify(response(True, "Successfully logged in", token)), 200
        else:
            return jsonify(''), 400
    except Exception as e:
        return jsonify(f'{e}, {password}'), 500
    
@app.route('/sign_up', methods=['POST'], endpoint='sign_up')
def sign_up():
    try:
        data = request.get_json()
        if data is not None:
            user = {
                'email': data['email'],
                'password': data['password'],
                'firstname': data['firstname'],
                'familyname': data['familyname'],
                'gender': data['gender'],
                'city': data['city'],
                'country': data['country']
            }

            if user['email'] is None:
                return jsonify(response(False, "Missing email")), 200
            
            if user['password'] is None:
                return jsonify(response(False, "Missing password")), 200
            
            if user['firstname'] is None:
                return jsonify(response(False, "Missing firstname")), 200
            
            if user['familyname'] is None:
                return jsonify(response(False, "Missing familyname")), 200
            
            if user['gender'] is None:
                return jsonify(response(False, "Missing gender")), 200
            
            if user['city'] is None:
                return jsonify(response(False, "Missing city")), 200
            
            if user['country'] is None:
                return jsonify(response(False, "Missing country")), 200
            
            if database_helper.find_user(user['email']) is not None:
                return jsonify(response(False, "User already exists")), 200
            
            if not re.match(email_pattern, user['email']) or len(user['password']) < 8:
                return jsonify(response(False, "Invalid email or password")), 200
            
            return jsonify(response(database_helper.sign_up_user(user), "Successfully signed up")), 200
        else:
            return jsonify(''), 400
    except Exception as e:
        return jsonify(f'{e}'), 500
    
@app.route('/sign_out', methods=['DELETE'], endpoint='sign_out')
def sign_out():
    try:
        headers = request.headers
        if headers is not None:
            token = headers.get('Authorization')
            if token is None:
                return jsonify(response(False, "Token missing")), 200
            
            user_email = database_helper.find_logged_in_user(token)
            if user_email is None:
                return jsonify(response(False, "Invalid token")), 200
            
            return jsonify(response(database_helper.log_out_user(user_email), "Succesfully signed out")), 200
        else:
            return jsonify(''), 400
    except Exception as e:
        return jsonify(f'{e}'), 500

@app.route('/change_password', methods=['PUT'], endpoint='change_password')
def change_password():
    try:
        data = request.get_json()
        headers = request.headers
        if data is not None and headers is not None:
            token = headers.get('Authorization')
            oldpassword = data['oldpassword']
            newpassword = data['newpassword']

            if token is None or oldpassword is None or newpassword is None:
                return jsonify(response(False, "No field can be empty")), 200
            
            if len(newpassword) < 8:
                return jsonify(response(False, "Invalid new password")), 200
            
            user_email = database_helper.find_logged_in_user(token)
            if user_email is None:
                return jsonify(response(False, "Invalid token")), 200
            
            user = database_helper.find_user(user_email)
            if user is None:
                return jsonify(response(False, "User not found")), 200
            
            if user['password'] != oldpassword:
                return jsonify(response(False, "Wrong old password"))
            
            return jsonify(response(database_helper.update_password(user_email, newpassword), \
                                     "Successfully changed password")), 200
        else:
            return jsonify(''), 400
    except Exception as e:
        return jsonify(f'{e}'), 500
    
@app.route('/get_user_data_by_token', methods=['GET'], endpoint='get_user_data_by_token')
def get_user_data_by_token():
    try:
        headers = request.headers
        if headers is not None:
            token = headers.get('Authorization')
            if token is None:
                return jsonify(response(False, "Token missing")), 200
            
            user_email = database_helper.find_logged_in_user(token)
            if user_email is None:
                return jsonify(response(False, "Invalid token")), 200
            
            user = database_helper.find_user(user_email)
            if user is None:
                return jsonify(response(False, "User not found")), 200
            
            del user['password']
            
            return jsonify(response(True, "Successfully retrived user information", user)), 200
        else:
            return jsonify(''), 400
    except Exception as e:
        return jsonify(f'{e}'), 500
    
@app.route('/get_user_data_by_email/<email>', methods=['GET'], endpoint='get_user_data_by_email')
def get_user_data_by_email(email):
    try:
        headers = request.headers
        if headers is not None:
            token = headers.get('Authorization')
            if token is None:
                return jsonify(response(False, "Token missing")), 200
            
            if database_helper.find_logged_in_user(token) is None:
                return jsonify(response(False, "Invalid token")), 200
            
            if not re.match(email_pattern, email):
                return jsonify(response(False, "Invalid email")), 200
            
            user = database_helper.find_user(email)
            if user is None:
                return jsonify(response(False, "User not found")), 200
            
            del user['password']
            
            return jsonify(response(True, "Successfully retrived user information", user)), 200
        else:
            return jsonify(''), 400
    except Exception as e:
        return jsonify(f'{e}'), 500
    
@app.route('/get_user_messages_by_token', methods=['GET'], endpoint='get_user_messages_by_token')
def get_user_messages_by_token():
    try:
        headers = request.headers
        if headers is not None:
            token = headers.get('Authorization')
            if token is None:
                return jsonify(response(False, "Token missing")), 200
            
            user_email = database_helper.find_logged_in_user(token)
            if user_email is None:
                return jsonify(response(False, "Invalid token")), 200
            
            messages = database_helper.get_user_messages(user_email)

            return jsonify(response(True, "User messages retrieved", messages)), 200
        else:
            return jsonify(''), 400
    except Exception as e:
        return jsonify(f'{e}'), 500
    
@app.route('/get_user_messages_by_email/<email>', methods=['GET'], endpoint='get_user_messages_by_email')
def get_user_messages_by_email(email):
    try:
        headers = request.headers
        if headers is not None:
            token = headers.get('Authorization')
            if token is None:
                return jsonify(response(False, "Token missing")), 200
            
            if not re.match(email_pattern, email):
                return jsonify(response(False, "Invalid email")), 200
            
            if database_helper.find_logged_in_user(token) is None:
                return jsonify(response(False, "Invalid token")), 200
            
            user = database_helper.find_user(email)
            if user is None:
                return jsonify(response(False, "User not found")), 200

            messages = database_helper.get_user_messages(user['email'])

            return jsonify(response(True, "User messages retrieved", messages))
        else:
            return jsonify(''), 400
    except Exception as e:
        return jsonify(f'{e}'), 500
    
@app.route('/post_message', methods=['POST'], endpoint='post_message')
def post_message():
    try:
        data = request.get_json()
        headers = request.headers
        if data is not None and headers is not None:
            token = headers.get('Authorization')
            if token is None:
                return jsonify(response(False, "Token missing")), 200
            
            message = data['message']
            if message is None:
                return jsonify(response(False, "Message missing")), 200
            
            if len(message) == 0:
                return jsonify(response(False, "Message cannot have length 0")), 200
            
            receiver = data['email']
            if receiver is None:
                return jsonify(response(False, "Email missing")), 200

            if not re.match(email_pattern, receiver):
                return jsonify(response(False, "Invalid email")), 200
            
            if database_helper.find_user(receiver) is None:
                return jsonify(response(False, "Non-existent receiver"))
            
            sender = database_helper.find_logged_in_user(token)
            if sender is None:
                return jsonify(response(False, "Invalid token")), 200
            
            return jsonify(response(database_helper.add_message(sender, receiver, message), "Message posted")), 200
        else:
            return jsonify(''), 400
    except Exception as e:
        return jsonify(f'{e}'), 500

if __name__ == '__main__':
    app.debug = True
    app.run(port=5001)
    