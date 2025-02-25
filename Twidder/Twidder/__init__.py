from flask import Flask
import Twidder.database_helper as db

app = Flask(__name__, template_folder='/templates', static_folder='/static')
app.debug = True

import Twidder.server

with app.app_context():
    db.init_db()
