# !source ../venv/bin/activate - to set python virtual environment
# !deactivate - to unset

# to reset db, delete 'database.db' and then
# !sqlite3 database.db < schema.sql - to create new db

from flask import Flask
app = Flask(__name__)

if __name__ == '__main__':
    app.debug = True
    app.run(port=5001)
    