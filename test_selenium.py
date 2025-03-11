from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
import time

driver = webdriver.Chrome()
driver.get("http://127.0.0.1:5000/")

driver.execute_script("window.navigator.geolocation.getCurrentPosition=function(success){"+
                                        "var position = {\"coords\" : {\"latitude\": \"58.4031695\",\"longitude\": \"15.5804731\"}};"+
                                        "success(position);}")

user1 = {
    "email": "johan@va.se",
    "password": "password",
    "firstname": "Johan",
    "familyname": "von Axelson",
    "gender": "Male",
    "city": "Linköping",
    "country": "Sweden"
}

user2 = {
    "email": "johan2@va.se",
    "password": "password",
    "firstname": "Johan2",
    "familyname": "von Axelson",
    "gender": "Male",
    "city": "Linköping",
    "country": "Sweden"
}

message1 = "Hello1"
message2 = "Hello2"
message3 = "Hello3"

def sign_up(user):
    try:
        # Fill out the form
        driver.find_element(By.ID, "email2").send_keys(user["email"])
        driver.find_element(By.ID, "password2").send_keys(user["password"])
        driver.find_element(By.ID, "repassword").send_keys(user["password"])
        driver.find_element(By.ID, "fname").send_keys(user["firstname"])
        driver.find_element(By.ID, "lname").send_keys(user["familyname"])
        
        # Select gender from dropdown
        gender_select = driver.find_element(By.ID, "gender")
        gender_select.click()
        gender_option = driver.find_element(By.XPATH, f"//option[@value='{user['gender']}']")
        gender_option.click()

        driver.find_element(By.ID, "city").send_keys(user["city"])
        driver.find_element(By.ID, "country").send_keys(user["country"])

        # Submit the form
        driver.find_element(By.ID, "sign").click()

        # Wait for an element on the home tab to appear
        WebDriverWait(driver, 2).until(
            EC.presence_of_element_located((By.ID, "home"))
        )

        print("✅ Successfully signed up")
    except:
        print("🚫 Unable to sign up")

def sign_out():
    try:
        # Click the "Account" tab (which is a button, not a link)
        account_button = driver.find_element(By.XPATH, "//button[text()='Account']")
        account_button.click()

        # Now click the SignOut button (it's an <input type="submit">)
        signout_button = driver.find_element(By.XPATH, "//input[@value='SignOut']")
        signout_button.click()

        # Wait until redirected back to landing page (look for "Sign up here" text)
        WebDriverWait(driver, 2).until(
            EC.presence_of_element_located((By.ID, "signup-header"))
        )

        print("✅ Successfully signed out")
    except:
        print("🚫 Unable to sign out")

def sign_in(user):
    try:
        driver.find_element(By.ID, "email").send_keys(user["email"])
        driver.find_element(By.ID, "password").send_keys(user["password"])

        driver.find_element(By.ID, "log").click()

        WebDriverWait(driver, 2).until(
            EC.presence_of_element_located((By.ID, "home"))
        )

        print("✅ Successfully signed in")
    except:
        print("🚫 Unable to sign in")

def post_message_to_user(receiver):
    try:
        # Click the "Browse" tab
        driver.find_element(By.XPATH, "//button[text()='Browse']").click()

        # Wait until the browse tab is visible
        WebDriverWait(driver, 2).until(
            EC.visibility_of_element_located((By.ID, "browse"))
        )

        # Enter email and search
        driver.find_element(By.ID, "browse-email").send_keys(receiver["email"])
        driver.find_element(By.XPATH, "//button[text()='Search']").click()

        # Wait for browse-user-home section to appear
        WebDriverWait(driver, 2).until(
            EC.visibility_of_element_located((By.ID, "browse-user-home"))
        )

        # Wait for message input to be clickable
        WebDriverWait(driver, 2).until(
            EC.element_to_be_clickable((By.ID, "browse-message-input"))
        )

        # Scroll to input and send message
        message_input = driver.find_element(By.ID, "browse-message-input")
        driver.execute_script("arguments[0].scrollIntoView(true);", message_input)
        message_input.send_keys(message1)

        # Click Post
        browse_post_button = driver.find_element(By.CSS_SELECTOR, "#browse-user-home button[onclick='postToBrowseUser()']")
        driver.execute_script("arguments[0].scrollIntoView(true);", browse_post_button)
        browse_post_button.click()
        
        time.sleep(10)

        # Reload and verify message appears
        browse_reload_button = driver.find_element(By.CSS_SELECTOR, "#browse-user-home button[onclick='reloadBrowseWall()']")
        driver.execute_script("arguments[0].scrollIntoView(true);", browse_reload_button)
        browse_reload_button.click()

        WebDriverWait(driver, 2).until(
            EC.presence_of_element_located((By.XPATH, f"//*[contains(text(), '{message1}')]"))
        )

        print("✅ Successfully posted message")
    except:
        print("🚫 Unable to post message")

def post_own_message():
    try:
        driver.find_element(By.XPATH, "//button[text()='Home']").click()

        WebDriverWait(driver, 2).until(
            EC.element_to_be_clickable((By.ID, "message-input"))
        )

        message_input = driver.find_element(By.ID, "message-input")
        driver.execute_script("arguments[0].scrollIntoView(true);", message_input)
        message_input.send_keys(message3)

        post_button = driver.find_element(By.CSS_SELECTOR, "#home button[onclick='postMessage()']")
        driver.execute_script("arguments[0].scrollIntoView(true);", post_button)
        post_button.click()

        time.sleep(10)

        reload_button = driver.find_element(By.CSS_SELECTOR, "#home button[onclick='reloadWall()']")
        driver.execute_script("arguments[0].scrollIntoView(true);", reload_button)
        reload_button.click()

        WebDriverWait(driver, 2).until(
            EC.presence_of_element_located((By.XPATH, f"//*[contains(text(), '{message3}')]"))
        )

        print("✅ Successfully posted own message")
    except:
        print("🚫 Unable to post own message")

def change_password(user):
    try:
        driver.find_element(By.XPATH, "//button[text()='Account']").click()
        new_password = "drowssap"
        driver.find_element(By.ID, "current-password").send_keys(user["password"])
        driver.find_element(By.ID, "new-password").send_keys(new_password)
        driver.find_element(By.ID, "repeat-new-password").send_keys(new_password)

        user["password"] = new_password
        
        driver.find_element(By.XPATH, "//button[text()='Change Password']").click()

        WebDriverWait(driver, 2).until(
            EC.presence_of_element_located((By.XPATH, "//*[contains(text(), 'Successfully changed password')]"))
        )

        print("✅ Successfully changed password")
    except:
        print("🚫 Unable to change password")

# Call the test
sign_up(user1)
sign_out()
sign_up(user2)
post_message_to_user(user1)
post_own_message()
change_password(user2)
sign_out()
sign_in(user2)

driver.close()