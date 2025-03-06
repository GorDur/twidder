<h1 style="display: flex; align-items: center;">
  <img src="Twidder/Twidder/static/images.jpeg" alt="Logo" style="width: 10px; height: auto; margin-right: 10px;">
  Twidder - A TDDD97 project
</h1>

# Twidder - A TDDD97 project
Authors: Johan and Gor

### About
Twidder is the web-app developed during the TDDD97 course on LiU. It is a simple social network app that may or may not be useful. 

### Run
If you are on a UNIX based system, good. Then follow these steps:

1. Create virtual environment with `virtualenv -p python3 venv`. 
2. Run `run_twidder.sh`. If it does not work, try `chmod +x run_twidder.sh` before running the script. The server starts up using [`gunicorn`](https://flask.palletsprojects.com/en/stable/deploying/gunicorn/) with 1 worker and 100 threads.
3. Open up your browser (tested on Chrome and Firefox) and use the url `127.0.0.1:5000/` to access the app.
4. Try it out!

![Twidder](Twidder/Twidder/static/wimage.png)