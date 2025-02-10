# !source ../venv/bin/activate - to set python virtual environment
# !deactivate - to unset

from flask import Flask, request, jsonify
import database_helper
app = Flask(__name__)

@app.route('/home/sign_in', methods=['POST'], endpoint='sign_in')
def sign_in():
    try:
        data = request.get_json()
        if data is not None:
            if 'email' in data and 'password' in data and len(data['password']) >= 8:
                result = database_helper.sign_in(data['email'], data['password'])
                if result['success'] == True:
                    return jsonify(result), 200
                else:
                    return jsonify(result), 400
            else:
                return '', 400
        else:
            return '', 400
    except Exception as e:
        return f'{e}', 500
    
@app.route('/home/sign_up', methods=['POST'], endpoint='sign_up')
def sign_up():
    try:
        data = request.get_json()
        if data is not None:
            if 'email' in data and 'password' in data and 'firstname' in data and 'familyname' in data and \
            'gender' in data and 'city' in data and 'country' in data:
                if len(data['email']) > 0 and len(data['password']) > 0 and len(data['firstname']) > 0 and \
                   len(data['familyname']) > 0 and len(data['gender']) > 0 and len(data['city']) > 0 and \
                   len(data['country']) > 0:
                    result = database_helper.sign_up(data['email'], \
                                            data['password'], \
                                            data['firstname'], \
                                            data['familyname'], \
                                            data['gender'], \
                                            data['city'], \
                                            data['country'])
                    if result['success'] == True:
                        return jsonify(result), 200
                    else:
                        return jsonify(result), 400
                else:
                    return '', 400
            else:
                return 'Invalid user information', 400
        else:
            return '', 400
    except Exception as e:
        return f'{e}', 500
    
@app.route('/home/sign_out', methods=['POST'], endpoint='sign_out')
def sign_out():
    try:
        data = request.get_json()
        if data is not None:
            if 'token' in data:
                result = database_helper.sign_out(data['token'])
                if result['success']:
                    return jsonify(result), 200
                else:
                    return jsonify(result), 400
            else:
                return '', 400
        else:
            return '', 400
    except Exception as e:
        return f'{e}', 500

@app.route('/home/change_password', methods=['PUT'], endpoint='change_password')
def change_password():
    try:
        data = request.get_json()
        if data is not None:
            if 'token' in data and 'oldpassword' in data and 'newpassword' in data:
                result = database_helper.change_password(data['token'], \
                                                          data['oldpassword'], \
                                                          data['newpassword'])
                if result['success']:
                    return jsonify(result), 200
                else:
                    return jsonify(result), 400
            else:
                return '', 400
        else:
            return '', 400
    except Exception as e:
        return f'{e}', 500
    
@app.route('/home/get_user_data_by_token/<token>', methods=['GET'], endpoint='get_user_data_by_token')
def get_user_data_by_token(token):
    try:
        if len(token) > 0:
            result = database_helper.get_user_data_by_token(token)
            if result['success']:
                return jsonify(result), 200
            else:
                return jsonify(result), 400
        else:
            return '', 400
    except Exception as e:
        return f'{e}', 500
    
@app.route('/home/get_user_data_by_email/<email>/<token>', methods=['GET'], endpoint='get_user_data_by_email')
def get_user_data_by_email(email, token):
    try:
        if len(token) > 0 or len(email) > 0:
            result = database_helper.get_user_data_by_email(token, email)
            if result['success']:
                return jsonify(result), 200
            else:
                return jsonify(result), 400
        else:
            return '', 400
    except Exception as e:
        return f'{e}', 500
    
@app.route('/home/get_user_messages_by_token/<token>', methods=['GET'], endpoint='get_user_messages_by_token')
def get_user_messages_by_token(token):
    try:
        if len(token) > 0:
            result = database_helper.get_user_messages_by_token(token)
            if result['success']:
                return jsonify(result), 200
            else:
                return jsonify(result), 400
        else:
            return '', 400
    except Exception as e:
        return f'{e}', 500
    
@app.route('/home/get_user_messages_by_email/<email>/<token>', methods=['GET'], endpoint='get_user_messages_by_email')
def get_user_messages_by_token(email, token):
    try:
        if len(token) > 0 and len(email) > 0:
            result = database_helper.get_user_messages_by_token(token, email)
            if result['success']:
                return jsonify(result), 200
            else:
                return jsonify(result), 400
        else:
            return '', 400
    except Exception as e:
        return f'{e}', 500
    
@app.route('/home/post_message', methods=['POST'], endpoint='post_message')
def post_message():
    try:
        data = request.get_json()
        if data is not None:
            if 'token' in data and 'message' in data and 'email' in data:
                result = database_helper.post_message(data['token'], data['message'], data['email'])
                if result['success']:
                    return jsonify(result), 200
                else:
                    return jsonify(result), 400
            else:
                return '', 400
        else:
            return '', 400
    except Exception as e:
        return f'{e}', 500

if __name__ == '__main__':
    app.debug = True
    app.run(port=5001)