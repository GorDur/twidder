# Twidder - A TDDD97 project

By: Gor and Johan

## About
Twidder is the web-app developed during the TDDD97 course on LiU. It is a simple social network app that may or may not be useful. 

## Run
If you are on a UNIX based system, good. Then follow these steps:

1. Create virtual environment with `virtualenv -p python3 venv`. 
2. Run `run_twidder.sh`. If it does not work, try `chmod +x run_twidder.sh` before running the script. The server starts up using [`gunicorn`](https://flask.palletsprojects.com/en/stable/deploying/gunicorn/) with 1 worker and 100 threads.
3. Open up your browser (tested on Chrome and Firefox) and use the url `127.0.0.1:5000/` to access the app.
4. Try it out!

![Twidder](Twidder/Twidder/static/images.jpeg)

## Project

Here is what we have added to the app for the last lab/project.

### Http status codes (2p)

Implemented in `client.js` and `server.py` files. 

### Geolocation (2p)

When a user posts a message, the location is shown under the post.

### Selenium tests (2p)

Tests for signing up, signing in, browsing and posting a message to a user, posting a message to your own wall, and changing password have been implemented as selenium tests in the `test_selenium.py` file. 