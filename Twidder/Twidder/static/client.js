displayView = function() {
    if (localStorage.getItem("token") === null) {
        document.body.innerHTML = document.getElementById("welcomeview").innerHTML;
    } else {
        document.body.innerHTML = document.getElementById("profileview").innerHTML;
    }

    setTimeout(() => {
        if (document.getElementById("home")) {
            openTab('home', null);
            loadUserInfo();
            reloadWall();
        }
    }, 0);


};

function fetchData() {
    fetch('/api/data')
        .then(response => response.json())
        .then(data => {
            document.getElementById('output').innerText = JSON.stringify(data);
        })
        .catch(error => console.error('Error:', error));
}


window.onload = function() {
    displayView();
};

validateLogin = function() {
    let password = document.getElementById("password");
    let errorMsg = document.getElementById("login-error");
    
    errorMsg.style.color = "red";
    errorMsg.textContent = "";

    let response = serverstub.signIn(document.getElementById("email").value, password.value);
    console.log(response);
    if (response.success) {
        localStorage.setItem("token", response.data)
        localStorage.setItem("tokenToEmail", JSON.stringify({ [token]: dataObject.email}));
        displayView();
    } else {
        console.log(response.message)
        errorMsg.textContent = response.message;
    }
};

validateSignup = function() {
    let password2 = document.getElementById("password2");
    let reppassword = document.getElementById("repassword");
    let errorMsg = document.getElementById("signup-error");

    let success = true;
    errorMsg.style.color = "red";
    errorMsg.textContent = "";

    let dataObject = {
        "email": document.getElementById("email2").value,
        "password": password2.value,
        "firstname": document.getElementById("fname").value,
        "familyname": document.getElementById("lname").value,
        "gender": document.getElementById("gender").value,
        "city": document.getElementById("city").value,
        "country": document.getElementById("country").value
    };

    if (!dataObject.city.length > 0 || !dataObject.firstname.length > 0 || !dataObject.familyname.length > 0
        || !dataObject.gender.length > 0 || !dataObject.city.length > 0 || !dataObject.country.length > 0) {
            success = false;
            errorMsg.textContent = ("All fields are required.");
    }

    if (password2.value.length < 8) {
        errorMsg.textContent = ("Password must be at least 8 characters long.");
        success = false;
    }
    
    if (password2.value !== reppassword.value) {
        errorMsg.textContent = ("Passwords do not match.");
        success = false;
    }

    if (success) {
        let response = serverstub.signUp(dataObject);
        console.log(response);

        if (response.success) {
            let signin = serverstub.signIn(dataObject.email, dataObject.password)
            if (signin.success) {
                localStorage.setItem("token", signin.data)
                displayView();
            }
        }
    }
};

logOut = function() {
    let response = serverstub.signOut(localStorage.getItem("token"));
    console.log(response);
    if (response.success) {
        localStorage.removeItem("token");
        displayView();
    }
};

openTab = function(tabName, event=null) {
    // Hide all tab content
    document.querySelectorAll(".tab-content").forEach(tab => {
        tab.style.display = "none";
    });

    // Remove 'active' class from all tab buttons
    document.querySelectorAll(".tab-button").forEach(button => {
        button.classList.remove("active");
    });

    // Show the selected tab and mark it as active
    document.getElementById(tabName).style.display = "block";
    
    // Mark the clicked tab button as active
    if (event) {
        event.currentTarget.classList.add("active");
    } else {
        // If called without event (page load), manually activate the Home tab button
        let homeTabButton = document.querySelector(".tab-button:first-child"); // First tab button
        if (homeTabButton) {
            homeTabButton.classList.add("active");
        }
    }
    
};

changePassword = function() {
    let currentPassword = document.getElementById("current-password").value;
    let newPassword = document.getElementById("new-password").value;
    let repeatPassword = document.getElementById("repeat-new-password").value;
    let messageBox = document.getElementById("password-message");

    messageBox.style.color = "red";
    messageBox.textContent = "";

    let token = localStorage.getItem("token");
    let userEmail = serverstub.getUserDataByToken(token).data.email;
    let userPassword = JSON.parse(localStorage.getItem("users"))[userEmail].password;

    // Validate input
    if (currentPassword !== userPassword) {
        messageBox.textContent = "Incorrect current password.";
        return;
    }
    if (newPassword.length < 8) {
        messageBox.textContent = "New password must be at least 8 characters long.";
        return;
    }
    if (newPassword !== repeatPassword) {
        messageBox.textContent = "Passwords do not match.";
        return;
    }
    if (currentPassword === newPassword) {
        messageBox.textContent = "New password must be different from the current password.";
        return;
    }

    
    let response = serverstub.changePassword(token, currentPassword, newPassword);

    messageBox.textContent = response.message;

    if (response.success) {
        messageBox.style.color = "green";
    }
};
loadUserInfo = function() {
    let token = localStorage.getItem("token");
    let response = serverstub.getUserDataByToken(token);

    if (response.success) {
        let user = response.data;
        document.getElementById("user-email").textContent = user.email;
        document.getElementById("user-firstname").textContent = user.firstname;
        document.getElementById("user-lastname").textContent = user.familyname;
        document.getElementById("user-gender").textContent = user.gender;
        document.getElementById("user-city").textContent = user.city;
        document.getElementById("user-country").textContent = user.country;
    } else {
        console.log("Error loading user info:", response.message);
    }
};
postMessage = function() {
    let token = localStorage.getItem("token");
    let message = document.getElementById("message-input").value.trim();
    let postMessage = document.getElementById("post-message");

    postMessage.style.color = "red";
    postMessage.textContent = "";

    if (message === "") {
        postMessage.textContent = ("Message cannot be empty!");
        return;
    }

    let response = serverstub.postMessage(token, message, null);

    if (response.success) {
        document.getElementById("message-input").value = ""; // Clear the input field
        postMessage.style.color = "green";
        postMessage.textContent = (response.message);
        reloadWall(); // Refresh the wall
    } else {
        postMessage.textContent = (response.message);
    }
};
reloadWall = function() {
    let token = localStorage.getItem("token");
    let response = serverstub.getUserMessagesByToken(token);

    let wallDiv = document.getElementById("user-wall");

    if (response.success) {
        let messages = response.data;

        if (messages.length === 0 && wallDiv.children.length === 0) {
            // Show "No messages" only if the wall is empty
            wallDiv.innerHTML = "<p>No messages yet.</p>";
            return;
        }

        messages.forEach(msg => {
            // Check if the message is already displayed (to avoid duplicates)
            let isMessageDisplayed = Array.from(wallDiv.children).some(
                child => child.textContent.includes(msg.content)
            );

            if (!isMessageDisplayed) {
                let messageElement = document.createElement("div");
                messageElement.classList.add("wall-message");
                messageElement.innerHTML = `<strong>${msg.writer}:</strong> ${msg.content}`;
                wallDiv.appendChild(messageElement);
            }
        });
    } else {
        console.log("Error loading wall messages:", response.message);
        if (wallDiv.children.length === 0) {
            wallDiv.innerHTML = "<p>Error loading messages.</p>";
        }
    }
};
browseUser = function() {
    let email = document.getElementById("browse-email").value.trim();
    let browseMessage = document.getElementById("browse-error");
    let userHomeDiv = document.getElementById("browse-user-home");

    userHomeDiv.style.display = "none"; // Hide the user's Home page
    browseMessage.style.color = "red";

    if (email === "") {
        browseMessage.textContent = "Please enter a valid email address.";
        return;
    }

    let token = localStorage.getItem("token");

    response = serverstub.getUserDataByEmail(token, email);
    if (response.success){
        browseMessage.style.color = "green";
        browseMessage.textContent = response.message;
        let browseUser = response.data;
        document.getElementById("browse-user-email").textContent = browseUser.email;
        document.getElementById("browse-user-firstname").textContent = browseUser.firstname;
        document.getElementById("browse-user-lastname").textContent = browseUser.familyname;
        document.getElementById("browse-user-gender").textContent = browseUser.gender;
        document.getElementById("browse-user-city").textContent = browseUser.city;
        document.getElementById("browse-user-country").textContent = browseUser.country;

        userHomeDiv.style.display = "block"; // Show the user's Home page
        reloadBrowseWall(email); // Load the user's wall
    }
    else {
        browseMessage.textContent = response.message;
    }
};
postToBrowseUser = function() {
    let token = localStorage.getItem("token");
    let email = document.getElementById("browse-user-email").textContent;
    let message = document.getElementById("browse-message-input").value.trim();
    let postError = document.getElementById("browse-post-error");

    postError.style.color = "red";
    postError.textContent = "";

    if (message === "") {
        postError.textContent = ("Message cannot be empty!");
        return;
    }

    let response = serverstub.postMessage(token, message, email);

    if (response.success) {
        postError.style.color = "green";
        postError.textContent = (response.message);
        document.getElementById("browse-message-input").value = ""; // Clear the input field
        reloadBrowseWall(email); // Reload the wall to show the new message
    } else {
        postError = (response.message); // Show error if the message could not be posted
    }


};
reloadBrowseWall = function() {
    let token = localStorage.getItem("token");
    let response = serverstub.getUserMessagesByEmail(token, document.getElementById("browse-user-email").textContent);

    let wallDiv = document.getElementById("browse-user-wall");

    if (response.success) {
        let messages = response.data;

        if (messages.length === 0 && wallDiv.children.length === 0) {
            // Show "No messages" only if the wall is empty
            wallDiv.innerHTML = "<p>No messages yet.</p>";
            return;
        }

        messages.forEach(msg => {
            // Check if the message is already displayed (to avoid duplicates)
            let isMessageDisplayed = Array.from(wallDiv.children).some(
                child => child.textContent.includes(msg.content)
            );

            if (!isMessageDisplayed) {
                let messageElement = document.createElement("div");
                messageElement.classList.add("browse-wall-message");
                messageElement.innerHTML = `<strong>${msg.writer}:</strong> ${msg.content}`;
                wallDiv.appendChild(messageElement);
            }
        });
    } else {
        console.log("Error loading wall messages:", response.message);
        if (wallDiv.children.length === 0) {
            wallDiv.innerHTML = "<p>Error loading messages.</p>";
        }
    }
};



