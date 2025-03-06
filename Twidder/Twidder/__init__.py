from flask import Flask
from flask_cors import CORS
import Twidder.database_helper as db

app = Flask(__name__, static_folder='static', static_url_path='', template_folder='templates')
CORS(app)
app.debug = True

import Twidder.server

with app.app_context():
    db.init_db()
