# to reset db, delete 'database.db' and then
# sqlite3 database.db < schema.sql

# pip install -e .
# flask --app Twidder run

# pip install .
# gunicorn -b 127.0.0.1:5000 --workers 1 --threads 100 Twidder:app

from flask import request, jsonify
from flask_sock import Sock
from Twidder import app
import Twidder.database_helper as database_helper
import re

app.config['SOCK_SERVER_OPTIONS'] = {'ping_interval': 10}
sock = Sock(app)
active_sessions = {}

email_pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'

@app.route('/')
def serve_client():
    return app.send_static_file('client.html')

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
        if not data:
            return jsonify(response(False, 'data missing')), 400
        
        email = data.get('username')
        password = data.get('password')

        if not email or not password:
            return jsonify(response(False, 'data empty')), 400
        
        if not re.match(email_pattern, email):
            return jsonify(response(False, 'invalid email')), 400
        
        if len(password) < 8:
            return jsonify(response(False, 'invalid password')), 400
        
        user = database_helper.find_user(email)
        if not user:
            return jsonify(response(False, 'user not found')), 401
        
        if user['password'] != password:
            return jsonify(response(False, 'wrong password')), 401

        # If the user is already logged in, notify their WebSocket session before logging them out
        if email in active_sessions:
            try:
                active_sessions[email].send('logout')  # Notify the previous session
                active_sessions[email].close()
                del active_sessions[email]       
            except:
                pass  # Ignore WebSocket errors if the session is already closed
            
        # database_helper.log_out_user(email)
        # Log in the user and get a new token
        token = database_helper.log_in_user(email)

        return jsonify(response(True, 'Successfully logged in', token)), 200
    except Exception as e:
        return jsonify(response(False, str(e))), 500
    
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

            for key, value in user.items():
                if not value:
                    return jsonify(response(False, f'missing {key}')), 400
            
            if database_helper.find_user(user['email']) is not None:
                return jsonify(response(False, 'user already exists')), 409
            
            if not re.match(email_pattern, user['email']):
                return jsonify(response(False, 'invalid email')), 400
        
            if len(user['password']) < 8:
                return jsonify(response(False, 'invalid password')), 400
            
            success = database_helper.sign_up_user(user)
            if success:
                return jsonify(response(True, 'Successfully signed up')), 201
            else:
                return jsonify(response(False, 'Error saving user to database')), 500
        else:
            return jsonify(response(False, 'data not found')), 400
    except Exception as e:
        return jsonify(response(False, f'{e}')), 500
    
@app.route('/sign_out', methods=['DELETE'], endpoint='sign_out')
def sign_out():
    try:
        headers = request.headers
        if headers is not None:
            token = headers.get('Authorization')
            if token is None:
                return jsonify(response(False, 'token missing')), 400
            
            user_email = database_helper.find_logged_in_user(token)
            if user_email is None:
                return jsonify(response(False, 'invalid token')), 401
            
            # Remove from active WebSocket sessions
            if user_email in active_sessions:
                del active_sessions[user_email]
            
            return jsonify(response(database_helper.log_out_user(user_email), 'Succesfully signed out')), 200
        else:
            return jsonify(response(False, 'missing header')), 400
    except Exception as e:
        return jsonify(response(False, f'{e}')), 500

@app.route('/change_password', methods=['PUT'], endpoint='change_password')
def change_password():
    try:
        data = request.get_json()
        headers = request.headers
        if data is not None: 
            if headers is None:
                return jsonify(response(False, 'missing header')), 400

            token = headers.get('Authorization')
            oldpassword = data['oldpassword']
            newpassword = data['newpassword']

            if token is None:
                return jsonify(response(False, 'token missing')), 400

            if oldpassword is None:
                return jsonify(response(False, 'oldpassword missing')), 400
            
            if newpassword is None:
                return jsonify(response(False, 'newpassword missing')), 400
            
            if len(newpassword) < 8:
                return jsonify(response(False, 'invalid new password')), 400
            
            user_email = database_helper.find_logged_in_user(token)
            if user_email is None:
                return jsonify(response(False, 'invalid token')), 401
            
            user = database_helper.find_user(user_email)
            
            if user['password'] != oldpassword:
                return jsonify(response(False, 'wrong old password')), 400
            
            return jsonify(response(database_helper.update_password(user_email, newpassword), \
                                     'Successfully changed password')), 200
        else:
            return jsonify(response(False, 'data missing')), 400
    except Exception as e:
        return jsonify(response(False, f'{e}')), 500
    
@app.route('/get_user_data_by_token', methods=['GET'], endpoint='get_user_data_by_token')
def get_user_data_by_token():
    try:
        headers = request.headers
        if headers is not None:
            token = headers.get('Authorization')
            if token is None:
                return jsonify(response(False, 'token missing')), 400
            
            user_email = database_helper.find_logged_in_user(token)
            if user_email is None:
                return jsonify(response(False, 'invalid token')), 401
            
            user = database_helper.find_user(user_email)
            
            del user['password']
            
            return jsonify(response(True, 'Successfully retrived user information', user)), 200
        else:
            return jsonify(response(False, 'missing header')), 400
    except Exception as e:
        return jsonify(response(False, f'{e}')), 500
    
@app.route('/get_user_data_by_email/<email>', methods=['GET'], endpoint='get_user_data_by_email')
def get_user_data_by_email(email):
    try:
        headers = request.headers
        if headers is not None:
            token = headers.get('Authorization')
            if token is None:
                return jsonify(response(False, 'token missing')), 400
            
            if database_helper.find_logged_in_user(token) is None:
                return jsonify(response(False, 'invalid token')), 401
            
            if not re.match(email_pattern, email):
                return jsonify(response(False, 'invalid email')), 400
            
            user = database_helper.find_user(email)
            if user is None:
                return jsonify(response(False, 'user not found')), 404
            
            del user['password']
            
            return jsonify(response(True, 'Successfully retrived user information', user)), 200
        else:
            return jsonify(response(False, 'missing header')), 400
    except Exception as e:
        return jsonify(response(False, f'{e}')), 500
    
@app.route('/get_user_messages_by_token', methods=['GET'], endpoint='get_user_messages_by_token')
def get_user_messages_by_token():
    try:
        headers = request.headers
        if headers is not None:
            token = headers.get('Authorization')
            if token is None:
                return jsonify(response(False, 'token missing')), 400
            
            user_email = database_helper.find_logged_in_user(token)
            if user_email is None:
                return jsonify(response(False, 'invalid token')), 401
            
            messages = database_helper.get_user_messages(user_email)

            return jsonify(response(True, 'User messages retrieved', messages)), 200
        else:
            return jsonify(response(False, 'missing header')), 400
    except Exception as e:
        return jsonify(response(False, f'{e}')), 500
    
@app.route('/get_user_messages_by_email/<email>', methods=['GET'], endpoint='get_user_messages_by_email')
def get_user_messages_by_email(email):
    try:
        headers = request.headers
        if headers is not None:
            token = headers.get('Authorization')
            if token is None:
                return jsonify(response(False, 'token missing')), 400
            
            if not re.match(email_pattern, email):
                return jsonify(response(False, 'invalid email')), 400
            
            if database_helper.find_logged_in_user(token) is None:
                return jsonify(response(False, 'invalid token')), 401
            
            user = database_helper.find_user(email)
            if user is None:
                return jsonify(response(False, 'user not found')), 404

            messages = database_helper.get_user_messages(user['email'])

            return jsonify(response(True, 'User messages retrieved', messages)), 200
        else:
            return jsonify(response(False, 'missing header')), 400
    except Exception as e:
        return jsonify(response(False, f'{e}')), 500
    
@app.route('/post_message', methods=['POST'], endpoint='post_message')
def post_message():
    try:
        data = request.get_json()
        headers = request.headers
        if data is not None:
            if headers is None:
                return jsonify(response(False, 'missing header')), 400

            token = headers.get('Authorization')
            if token is None:
                return jsonify(response(False, 'token missing')), 400
            
            message = data['message']
            if message is None:
                return jsonify(response(False, 'message missing')), 400
            
            if len(message) == 0:
                return jsonify(response(False, 'message length 0')), 400
            
            receiver = data['email']
            if receiver is None:
                return jsonify(response(False, 'email missing')), 400

            if not re.match(email_pattern, receiver):
                return jsonify(response(False, 'invalid email')), 400
            
            if database_helper.find_user(receiver) is None:
                return jsonify(response(False, 'user not found')), 404
            
            sender = database_helper.find_logged_in_user(token)
            if sender is None:
                return jsonify(response(False, 'invalid token')), 401
            
            # Extract coordinates from the request data
            lat = data.get('lat')
            lng = data.get('lng')

            
            return jsonify(response(database_helper.add_message(sender, receiver, message, lat, lng), 'Message posted')), 201
        else:
            return jsonify(response(False, 'data missing')), 400
    except Exception as e:
        return jsonify(response(False, f'{e}')), 500
    
@sock.route('/ws')
def websocket(ws):
    ''' WebSocket route for real-time user session tracking '''
    token = request.args.get('token')
    user_email = database_helper.find_logged_in_user(token)

    if user_email is None:
        ws.close()
        return

    # If user already has a session, notify the previous session before replacing
    if user_email in active_sessions:
        try:
            active_sessions[user_email].send('logout')  # Notify first session
            # active_sessions[user_email].close()
            del active_sessions[user_email]
        except:
            print('Error with web socket')  # Handle if the socket was already closed

    # Store new WebSocket connection
    active_sessions[user_email] = ws

    try:
        while True:
            msg = ws.receive()
            if msg == 'ping':
                ws.send('pong')
    except:
        pass
    finally:
        # Remove from active_sessions if it's the same WebSocket
        if active_sessions.get(user_email) == ws:
            del active_sessions[user_email]

if __name__ == '__main__':
    app.debug = True
    app.run(port=5001)
