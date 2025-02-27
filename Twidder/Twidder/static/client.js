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

 async function validateLogin(eventOrEmail, password = null) {
    let email;
    if (eventOrEmail && typeof eventOrEmail.preventDefault === "function") {
        eventOrEmail.preventDefault();
        email = document.getElementById("email").value;
        password = document.getElementById("password").value;
    } else {
        email = eventOrEmail;
    }

    let errorMsg = document.getElementById("login-error");
    
    errorMsg.style.color = "red";
    errorMsg.textContent = "";

    // If email and password are not provided, get them from input fields
    if (!email || !password) {
        email = document.getElementById("email").value;
        password = document.getElementById("password").value;
    }

    let response = await fetch("/sign_in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: email, password: password })
    });

    let result = await response.json();

    if (result.success) {
        localStorage.setItem("token", result.data);
        displayView();
    } else {
        errorMsg.textContent = result.message;
    }
};

async function validateSignup(event) {
    if (event) event.preventDefault();
    
    let password = document.getElementById("password2").value;
    let repPassword = document.getElementById("repassword").value;
    let errorMsg = document.getElementById("signup-error");

    errorMsg.style.color = "red";
    errorMsg.textContent = "";

    let user = {
        email: document.getElementById("email2").value.trim(),
        password: password.trim(),
        firstname: document.getElementById("fname").value.trim(),
        familyname: document.getElementById("lname").value.trim(),
        gender: document.getElementById("gender").value,
        city: document.getElementById("city").value.trim(),
        country: document.getElementById("country").value.trim()
    };

    // Check if any field is empty
    if (
        !user.email || !user.password || !user.firstname || !user.familyname ||
        !user.gender || !user.city || !user.country
    ) {
        errorMsg.textContent = "All fields are required.";
        return;
    }

    // Validate password length and match
    if (password.length < 8) {
        errorMsg.textContent = "Password must be at least 8 characters long.";
        return;
    }
    if (password !== repPassword) {
        errorMsg.textContent = "Passwords do not match.";
        return;
    }

    // Send request to Flask server
    let response = await fetch("/sign_up", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(user)
    });

    let result = await response.json();

    if (result.success) {
        await validateLogin(user.email, user.password);  // Auto-login after signup
    } else if (response.status === 409){
        errorMsg.textContent = "An account with this email already exists.";
    } else {
        errorMsg.textContent = result.message;
    }
};


async function logOut() {
    let token = localStorage.getItem("token");

    let response = await fetch("/sign_out", {
        method: "DELETE",
        headers: { "Authorization": token }
    });

    let result = await response.json();

    if (result.success) {
        localStorage.removeItem("token");
        displayView();
    }
}
;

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

async function changePassword() {
    let currentPassword = document.getElementById("current-password").value;
    let newPassword = document.getElementById("new-password").value;
    let repeatPassword = document.getElementById("repeat-new-password").value;
    let messageBox = document.getElementById("password-message");

    messageBox.style.color = "red";
    messageBox.textContent = "";

    let token = localStorage.getItem("token");

    // Validate input
    if (!currentPassword || !newPassword || !repeatPassword) {
        messageBox.textContent = "All fields are required.";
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

    try {
        let response = await fetch("/change_password", {
            method: "PUT",
            headers: { 
                "Content-Type": "application/json",
                "Authorization": token 
            },
            body: JSON.stringify({ 
                oldpassword: currentPassword, 
                newpassword: newPassword 
            })
        });

        let result = await response.json();
        messageBox.textContent = result.message;

        if (result.success) {
            messageBox.style.color = "green";
        }
    } catch (error) {
        messageBox.textContent = "An error occurred while changing password.";
    }
};

async function loadUserInfo() {
    let token = localStorage.getItem("token");

    let response = await fetch("/get_user_data_by_token", {
        method: "GET",
        headers: { "Authorization": token }
    });

    let result = await response.json();

    if (result.success) {
        let user = result.data;
        document.getElementById("user-email").textContent = user.email;
        document.getElementById("user-firstname").textContent = user.firstname;
        document.getElementById("user-lastname").textContent = user.familyname;
        document.getElementById("user-gender").textContent = user.gender;
        document.getElementById("user-city").textContent = user.city;
        document.getElementById("user-country").textContent = user.country;
    } else {
        console.log("Error loading user info:", result.message);
    }
};

async function postMessage() {
    let token = localStorage.getItem("token");
    let message = document.getElementById("message-input").value.trim();
    let postMessage = document.getElementById("post-message");

    postMessage.style.color = "red";
    postMessage.textContent = "";

    if (message === "") {
        postMessage.textContent = "Message cannot be empty!";
        return;
    }

    let response = await fetch("/post_message", {
        method: "POST",
        headers: { 
            "Content-Type": "application/json",
            "Authorization": token
        },
        body: JSON.stringify({ 
            message: message, 
            email: document.getElementById("user-email").textContent 
        })        
    });

    let result = await response.json();

    if (result.success) {
        document.getElementById("message-input").value = ""; // Clear input
        postMessage.style.color = "green";
        postMessage.textContent = result.message;
        reloadWall(); // Refresh wall
    } else {
        postMessage.textContent = result.message;
    }
};

async function reloadWall() {
    let token = localStorage.getItem("token");

    let response = await fetch("/get_user_messages_by_token", {
        method: "GET",
        headers: { "Authorization": token }
    });

    let result = await response.json();

    let wallDiv = document.getElementById("user-wall");
    wallDiv.innerHTML = "";  // Clear old messages

    if (result.success) {
        let messages = result.data;
        if (messages.length === 0) {
            wallDiv.innerHTML = "<p>No messages yet.</p>";
            return;
        }

        messages.forEach(msg => {
            let messageElement = document.createElement("div");
            messageElement.classList.add("wall-message");
            messageElement.innerHTML = `<strong>${msg.writer}:</strong> ${msg.content}`;
            wallDiv.appendChild(messageElement);
        });
    } else {
        wallDiv.innerHTML = "<p>Error loading messages.</p>";
    }
};

async function browseUser() {
    let email = document.getElementById("browse-email").value.trim();
    let browseMessage = document.getElementById("browse-error");
    let userHomeDiv = document.getElementById("browse-user-home");

    userHomeDiv.style.display = "none"; // Hide the user's Home page
    browseMessage.style.color = "red";
    browseMessage.textContent = "";

    if (email === "") {
        browseMessage.textContent = "Please enter a valid email address.";
        return;
    }

    let token = localStorage.getItem("token");

    try {
        let response = await fetch(`/get_user_data_by_email/${email}`, {
            method: "GET",
            headers: { "Authorization": token }
        });

        let result = await response.json();

        if (result.success) {
            browseMessage.style.color = "green";
            browseMessage.textContent = result.message;
            let browseUser = result.data;

            document.getElementById("browse-user-email").textContent = browseUser.email;
            document.getElementById("browse-user-firstname").textContent = browseUser.firstname;
            document.getElementById("browse-user-lastname").textContent = browseUser.familyname;
            document.getElementById("browse-user-gender").textContent = browseUser.gender;
            document.getElementById("browse-user-city").textContent = browseUser.city;
            document.getElementById("browse-user-country").textContent = browseUser.country;

            userHomeDiv.style.display = "block"; // Show the user's Home page
            reloadBrowseWall(email); // Load the user's wall
        } else {
            browseMessage.textContent = result.message;
        }
    } catch (error) {
        browseMessage.textContent = "An error occurred while fetching user data.";
    }
};

async function postToBrowseUser() {
    let token = localStorage.getItem("token");
    let email = document.getElementById("browse-user-email").textContent;
    let message = document.getElementById("browse-message-input").value.trim();
    let postError = document.getElementById("browse-post-error");

    postError.style.color = "red";
    postError.textContent = "";

    if (message === "") {
        postError.textContent = "Message cannot be empty!";
        return;
    }

    try {
        let response = await fetch("/post_message", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": token
            },
            body: JSON.stringify({ message: message, email: email })
        });

        let result = await response.json();

        if (result.success) {
            postError.style.color = "green";
            postError.textContent = result.message;
            document.getElementById("browse-message-input").value = ""; // Clear input field
            reloadBrowseWall(email); // Reload the wall to show the new message
        } else {
            postError.textContent = result.message;
        }
    } catch (error) {
        postError.textContent = "An error occurred while posting the message.";
    }
};

async function reloadBrowseWall(email) {
    let token = localStorage.getItem("token");
    let wallDiv = document.getElementById("browse-user-wall");

    try {
        let response = await fetch(`/get_user_messages_by_email/${email}`, {
            method: "GET",
            headers: { "Authorization": token }
        });

        let result = await response.json();
        wallDiv.innerHTML = ""; // Clear previous messages

        if (result.success) {
            let messages = result.data;

            if (messages.length === 0) {
                wallDiv.innerHTML = "<p>No messages yet.</p>";
                return;
            }

            messages.forEach(msg => {
                let messageElement = document.createElement("div");
                messageElement.classList.add("browse-wall-message");
                messageElement.innerHTML = `<strong>${msg.writer}:</strong> ${msg.content}`;
                wallDiv.appendChild(messageElement);
            });
        } else {
            wallDiv.innerHTML = `<p>${result.message}</p>`;
        }
    } catch (error) {
        wallDiv.innerHTML = "<p>An error occurred while loading messages.</p>";
    }
};



