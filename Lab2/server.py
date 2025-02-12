# !source ../venv/bin/activate - to set python virtual environment
# !deactivate - to unset

# to reset db, delete 'database.db' and then
# !sqlite3 database.db < schema.sql - to create new db

from flask import Flask, request, jsonify
import database_helper
app = Flask(__name__)

@app.route('/sign_in', methods=['POST'], endpoint='sign_in')
def sign_in():
    try:
        data = request.get_json()
        if data is not None:
            if 'username' in data and 'password' in data:
                result = database_helper.sign_in(data['username'], data['password'])
                return jsonify(result), 200
            else:
                return jsonify(''), 400
        else:
            return jsonify(''), 400
    except Exception as e:
        return jsonify(f'{e}'), 500
    
@app.route('/sign_up', methods=['POST'], endpoint='sign_up')
def sign_up():
    try:
        data = request.get_json()
        if data is not None:
            result = database_helper.sign_up(data['email'], \
                                             data['password'], \
                                             data['firstname'], \
                                             data['familyname'], \
                                             data['gender'], \
                                             data['city'], \
                                             data['country'])
            return jsonify(result), 200
        else:
            return jsonify(''), 400
    except Exception as e:
        return jsonify(f'{e}'), 500
    
@app.route('/sign_out', methods=['DELETE'], endpoint='sign_out')
def sign_out():
    try:
        headers = request.headers
        if headers is not None:
            result = database_helper.sign_out(headers.get('Authorization'))
            return jsonify(result), 200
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
            if 'Authorization' in headers and 'oldpassword' in data and 'newpassword' in data:
                result = database_helper.change_password(headers['Authorization'], \
                                                          data['oldpassword'], \
                                                          data['newpassword'])
                return jsonify(result), 200
            else:
                return jsonify(''), 400
        else:
            return jsonify(''), 400
    except Exception as e:
        return jsonify(f'{e}'), 500
    
@app.route('/get_user_data_by_token', methods=['GET'], endpoint='get_user_data_by_token')
def get_user_data_by_token():
    try:
        headers = request.headers
        if headers is not None:
            result = database_helper.get_user_data_by_token(headers.get('Authorization'))
            return jsonify(result), 200
        else:
            return jsonify(''), 400
    except Exception as e:
        return jsonify(f'{e}'), 500
    
@app.route('/get_user_data_by_email/<email>', methods=['GET'], endpoint='get_user_data_by_email')
def get_user_data_by_email(email):
    try:
        headers = request.headers
        if headers is not None:
            result = database_helper.get_user_data_by_email(headers.get('Authorization'), email)
            return jsonify(result), 200
        else:
            return jsonify(''), 400
    except Exception as e:
        return jsonify(f'{e}'), 500
    
@app.route('/get_user_messages_by_token', methods=['GET'], endpoint='get_user_messages_by_token')
def get_user_messages_by_token():
    try:
        headers = request.headers
        if headers is not None:
            result = database_helper.get_user_messages_by_token(headers.get('Authorization'))
            return jsonify(result), 200
        else:
            return jsonify(''), 400
    except Exception as e:
        return jsonify(f'{e}'), 500
    
@app.route('/get_user_messages_by_email/<email>', methods=['GET'], endpoint='get_user_messages_by_email')
def get_user_messages_by_email(email):
    try:
        headers = request.headers
        if headers is not None:
            result = database_helper.get_user_messages_by_email(headers.get('Authorization'), email)
            return jsonify(result), 200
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
            if 'message' in data and 'email' in data:
                result = database_helper.post_message(headers.get('Authorization'), data['message'], data['email'])
                return jsonify(result), 200
            else:
                return jsonify(''), 400
        else:
            return jsonify(''), 400
    except Exception as e:
        return jsonify(f'{e}'), 500

if __name__ == '__main__':
    app.debug = True
    app.run(port=5001)
    