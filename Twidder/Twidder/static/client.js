const BASE_URL = "http://127.0.0.1:5000/";
let socket = null;
let token = null;

displayView = function() {
    let token = localStorage.getItem("token")
    if (!token) {
        document.body.innerHTML = document.getElementById("welcomeview").innerHTML;
    } else {
        document.body.innerHTML = document.getElementById("profileview").innerHTML;
        establishWebSocket();
    }

    setTimeout(() => {
        if (document.getElementById("home")) {
            openTab("home", null);
            loadUserInfo();
            reloadWall();
        }
    }, 0);
};

function establishWebSocket() {
    if (socket && socket.readyState === WebSocket.OPEN) {
        socket.close();
    }

    token = localStorage.getItem("token");
    if (!token) return;

    socket = new WebSocket(`ws://127.0.0.1:5000/ws?token=${token}`);
    console.log("WebSocket open");

    socket.onmessage = function(event) {
        if (event.data === "logout") {    
            localStorage.removeItem("token");
            alert("Since your session has expired you will now be logged out")
            if (socket) {
                socket.close();
            }
            displayView();
        }
    };

    socket.onclose = function() {
        console.log("WebSocket closed");
    };

    socket.onerror = function(error) {
        console.log(`Websocket error: ${error}`);
    }
};

window.onload = function() {
    displayView();
};

validateLogin = function(email=null, password=null) {
    event.preventDefault()

    let doc_password = document.getElementById("password");
    let errorMsg = document.getElementById("login-error");

    let request = {
        "username": email == null ? document.getElementById("email").value : email,
        "password": password == null ? doc_password.value : password
    }
    
    errorMsg.style.color = "red";
    errorMsg.textContent = "";

    let xhr = createRequest("POST", BASE_URL + "sign_in", null);
    xhr.onreadystatechange = function() {
        if (xhr.readyState === 4) {
            if (xhr.status === 200) {
                try {
                    let response = JSON.parse(xhr.responseText);
                    if (response.success) {
                        let token = response.data;
                        localStorage.setItem("token", token);
                        displayView();
                    } else {
                        console.log(response);
                        errorMsg.textContent = response.message;
                    }
                } catch (e) {
                    console.log(e);
                    errorMsg.textContent = "An error occurred. Please try again.";
                }
            } else if (xhr.status === 400) {
                try {
                    let response = JSON.parse(xhr.responseText);
                    if (response.message === "invalid email") {
                        errorMsg.textContent = "Email is not valid";
                    } else if (response.message === "invalid password") {
                        errorMsg.textContent = "Password must be at least 8 characters";
                    } else {
                        errorMsg.textContent = "Please fill all fields";
                    }
                } catch (e) {
                    console.log(e);
                    errorMsg.textContent = "Something went wrong. Please try again."
                }
            } else if (xhr.status === 401) {
                errorMsg.textContent = "Wrong username or password";
            } else if (xhr.status === 500) {
                errorMsg.textContent = "Something went wrong. Please try again.";
            } else {
                errorMsg.textContent = "Something went wrong. Please try again.";
            }
        }
    }
    xhr.send(JSON.stringify(request));
    return false;
};

validateSignup = function() {
    event.preventDefault();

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
        let xhr = createRequest("POST", BASE_URL + "sign_up", null);
        xhr.onreadystatechange = function() {
            if (xhr.readyState === 4) {
                if (xhr.status === 201) {
                    try {
                        let response = JSON.parse(xhr.responseText);
                        if (response.success) {
                            validateLogin(dataObject.email, dataObject.password);
                        } else {
                            console.log(response);
                            errorMsg.textContent = response.message;
                        }
                    } catch (e) {
                        console.log(e);
                    }
                } else if (xhr.status === 400) {
                    try {
                        let response = JSON.parse(xhr.responseText);
                        if (response.message === "invalid email") {
                            errorMsg.textContent = "Email is not valid";
                        } else if (response.message === "invalid password") {
                            errorMsg.textContent = "Password must be at least 8 characters";
                        } else {
                            errorMsg.textContent = "Please fill all fields";
                        }
                    } catch (e) {
                        console.log(e);
                        errorMsg.textContent = "Something went wrong. Please try again.";
                    }
                } else if (xhr.status === 409) {
                    errorMsg.textContent = "Username already taken! Please choose another.";
                } else if (xhr.status === 500) {
                    errorMsg.textContent = "Something went wrong. Please try again.";
                } else {
                    try {
                        console.log(JSON.parse(xhr.responseText))
                        errorMsg.style.color = "red";
                        errorMsg.textContent = JSON.parse(xhr.responseText).message;
                    } catch (e) {
                        console.log(e);
                    }
                }
            }
        }
        xhr.send(JSON.stringify(dataObject));
        return false;
    }
};

logOut = function() {
    let message = document.getElementById("password-message");

    message.style.color = "red";
    message.textContent = "";

    let token = localStorage.getItem("token");
    let xhr = createRequest("DELETE", BASE_URL + "sign_out", token);
    xhr.onreadystatechange = function() {
        if (xhr.readyState === 4) {
            if (xhr.status === 200) {
                try {
                    let response = JSON.parse(xhr.responseText);
                    if (response.success) {
                        localStorage.removeItem("token");

                        if (socket) {
                            socket.close();
                        }
                        
                        displayView();
                    } else {
                        console.log(response);
                    }
                } catch (e) {
                    console.log(e);
                }
            } else if (xhr.status === 401) {
                // This is for the case when the user has a leftover token not in the database
                // force remove token and redirect to welcomeview
                localStorage.removeItem("token");
                if (socket) {
                    socket.close();
                }
                
                displayView();
            } else if (xhr.status === 500) {
                message.textContent = "Server error. Unable to log out.";
            } else {
                message.textContent = "Unable to log out.";
            }
        }
    }
    xhr.send()
};

openTab = function(tabName, event=null) {
    // Hide all tab content
    document.querySelectorAll(".tab-content").forEach(tab => {
        tab.style.display = "none";
    });

    // Remove "active" class from all tab buttons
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

    // Validate input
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

    let token = localStorage.getItem("token");
    let data = {
        "oldpassword": currentPassword,
        "newpassword": newPassword
    }

    let xhr = createRequest("PUT", BASE_URL + "change_password", token);
    xhr.onreadystatechange = function() {
        if (xhr.readyState === 4) {
            if (xhr.status === 200) {
                try {
                    let response = JSON.parse(xhr.responseText);
                    if (response.success) {
                        messageBox.style.color = "green";
                    } else {
                        messageBox.style.color = "red";
                    }
                    messageBox.textContent = "Successfully changed password";
                } catch (e) {
                    messageBox.style.color = "red";
                    messageBox.textContent = "Unable to change password. Try again later.";
                    console.log(e);
                }
            } else if (xhr.status === 400) {
                try {
                    let response = JSON.parse(xhr.responseText);
                    messageBox.style.color = "red";
                    if (response.message === "oldpassword missing" || response.message === "newpassword missing") {
                        messageBox.textContent = "Please fill out all fields";
                    } else if (response.message === "token missing") {
                        messageBox.textContent = "User not logged in";
                    } else if (response.message === "invalid new password") {
                        messageBox.textContent = "New password must contain at least 8 characters";
                    } else {
                        messageBox.textContent = "Request data is missing. Log out and try again.";
                    }
                } catch (e) {
                    console.log(e);
                    messageBox.style.color = "red";
                    messageBox.textContent = "Something went wrong. Please try again.";
                }
            } else if (xhr.status === 401) {
                messageBox.style.color = "red";
                messageBox.textContent = "User not logged in";
            } else if (xhr.status === 500) {
                messageBox.style.color = "red";
                messageBox.textContent = "Server error. Please try again later.";
            } else {
                messageBox.style.color = "red";
                messageBox.textContent = "Something went wrong. Please try again.";
            }
        }
    }
    xhr.send(JSON.stringify(data));
};

loadUserInfo = function() {
    let userInfo = document.getElementById("user-info-error");
    userInfo.style.color = "red";
    userInfo.textContent = "";

    let token = localStorage.getItem("token");
    let xhr = createRequest("GET", BASE_URL + "get_user_data_by_token", token);
    xhr.onreadystatechange = function() {
        if (xhr.readyState === 4) {
            if (xhr.status === 200) {
                try {
                    let response = JSON.parse(xhr.responseText);
                    if (response.success) {
                        let user = response.data;
                        document.getElementById("user-email").textContent = user.email;
                        document.getElementById("user-firstname").textContent = user.firstname;
                        document.getElementById("user-lastname").textContent = user.familyname;
                        document.getElementById("user-gender").textContent = user.gender;
                        document.getElementById("user-city").textContent = user.city;
                        document.getElementById("user-country").textContent = user.country;
                    } else {
                        userInfo.textContent = "Error loading user info";
                    }
                } catch (e) {
                    userInfo.textContent = "Error loading user info";
                    console.log(e);
                }
            } else if (xhr.status === 400) {
                userInfo.textContent = "Unable to load user info. Please try to log in again.";
            } else if (xhr.status === 401) {
                userInfo.textContent = "You are not logged in. Please log in and try again.";
            } else if (xhr.status === 500) {
                userInfo.textContent = "Server error. Please try again later.";
            } else {
                userInfo.textContent = "Something went wrong. Please try again.";
            }
        }
    }
    xhr.send();
};

postMessage = function() {
    let token = localStorage.getItem("token");
    let message = document.getElementById("message-input").value.trim();
    let postMessage = document.getElementById("post-message");
    let receiver = document.getElementById("user-email").textContent;

    postMessage.style.color = "red";
    postMessage.textContent = "";

    if (message === "") {
        postMessage.textContent = ("Message cannot be empty!");
        return;
    }
    getUserLocation((coords) => {
        let data = {
            "message": message,
            "email": receiver,
            "lat": coords ? coords.lat : null,
            "lng": coords ? coords.lng : null

        }
        
        // Change to XMLHttpRequest object
        let xhr = createRequest("POST", BASE_URL + "post_message", token);
        xhr.onreadystatechange = function() {
            if (xhr.readyState === 4) {
                if (xhr.status === 201) {
                    try {
                        let response = JSON.parse(xhr.responseText);
                        if (response.success) {
                            document.getElementById("message-input").value = ""; // Clear the input field
                            postMessage.style.color = "green";
                            postMessage.textContent = "Message posted!";
                            reloadWall(); // Refresh the wall
                        } else {
                            postMessage.style.color = "red";
                            postMessage.textContent = "Unable to post message";
                        }
                    } catch (e) {
                        postMessage.style.color = "red";
                        postMessage.textContent = "Unable to post message";
                        console.log(e);
                    }
                } else if (xhr.status === 400) {
                    postMessage.style.color = "red";
                    try {
                        let response = JSON.parse(xhr.responseText);
                        if (response.message === "message missing" || response.message === "message length 0") {
                            postMessage.textContent = "Message cannot be empty";
                        } else {
                            postMessage.textContent = "Unable to post message";
                        }
                    } catch (e) {
                        console.log(e);
                    }
                } else if (xhr.status === 401) {
                    postMessage.textContent = "You are not logged in. Please log in and try again.";
                } else if (xhr.status === 500) {
                    postMessage.textContent = "Server error. Please try again later.";
                } else {
                    postMessage.textContent = "Something went wrong. Please try again.";
                }
            }
        }
        xhr.send(JSON.stringify(data));
    });  
};

reloadWall = function() {
    let token = localStorage.getItem("token");
    let wallDiv = document.getElementById("user-wall");

    // Change to XMLHttpRequest object
    let xhr = createRequest("GET", BASE_URL + "get_user_messages_by_token", token);
    xhr.onreadystatechange = function() {
        if (xhr.readyState === 4) {
            if (xhr.status === 200) {
                try {
                    let response = JSON.parse(xhr.responseText);
                    //console.log(response);
                    if (response.success) {
                        let reponseData = response.data;
                        let senders = Object.keys(reponseData);
                        if (senders.length === 0 && wallDiv.children.length === 0) {
                            // Show "No messages" only if the wall is empty
                            wallDiv.innerHTML = "<p>No messages yet.</p>";
                            return;
                        }

                        let displayedMessageIds = new Set();
                        wallDiv.innerHTML = "";  // Clear the wall before adding messages

                        senders.forEach(sender => {
                            let messages = reponseData[sender];
                            messages.forEach(msgObj => {
                                if (!displayedMessageIds.has(msgObj.id)) {
                                    displayedMessageIds.add(msgObj.id);
                        
                                    let messageElement = document.createElement("div");
                                    messageElement.classList.add("wall-message");
                                    messageElement.innerHTML = `<strong>${sender}:</strong> ${msgObj.msg}`;
                                    if (msgObj.lat != null && msgObj.lng != null) {
                                        // Option 1: Show a placeholder that gets updated when the address is fetched
                                        messageElement.innerHTML += `<br><em>Location:</em> Loading...`;
                                        getAddressFromCoords(msgObj.lat, msgObj.lng, (address) => {
                                            // Replace the placeholder with the human-readable address
                                            messageElement.innerHTML = messageElement.innerHTML.replace("Loading...", address);
                                        });
                                    }
                                    
                                    wallDiv.appendChild(messageElement);
                                }
                            });
                        });
                    } else {
                        console.log("Error loading wall messages:", response.message);
                        if (wallDiv.children.length === 0) {
                            wallDiv.innerHTML = "<p>Error loading messages.</p>";
                        }
                    }
                } catch (e) {
                    console.log(e);
                }
            } else if (xhr.status === 400) {
                wallDiv.innerHTML = "<p>Error with user data.</p>";
                return;
            } else if (xhr.status === 401) {
                wallDiv.innerHTML = "<p>Error loading messages. Please log out and try again.</p>"
                return;
            } else if (xhr.status === 500) {
                wallDiv.innerHTML = "<p>Server error. Please try again later.</p>"
                return;
            } else {
                wallDiv.innerHTML = "<p>Something went wrong. Please try again.</p>"
                return;
            }
        }
    }
    xhr.send();
};

browseUser = function() {
    let email = document.getElementById("browse-email").value.trim();
    let browseMessage = document.getElementById("browse-error");
    let userHomeDiv = document.getElementById("browse-user-home");

    userHomeDiv.style.display = "none"; // Hide the user"s Home page
    browseMessage.style.color = "red";

    if (email === "") {
        browseMessage.textContent = "Please enter a valid email address.";
        return;
    }

    let token = localStorage.getItem("token");

    let xhr = createRequest("GET", BASE_URL + "get_user_data_by_email/" + email, token);
    xhr.onreadystatechange = function() {
        if (xhr.readyState === 4) {
            if (xhr.status === 200) {
                try {
                    let response = JSON.parse(xhr.responseText);
                    if (response.success) {
                        browseMessage.style.color = "green";
                        browseMessage.textContent = "Successfully retreived user information";
                        let browseUser = response.data;
                        document.getElementById("browse-user-email").textContent = browseUser.email;
                        document.getElementById("browse-user-firstname").textContent = browseUser.firstname;
                        document.getElementById("browse-user-lastname").textContent = browseUser.familyname;
                        document.getElementById("browse-user-gender").textContent = browseUser.gender;
                        document.getElementById("browse-user-city").textContent = browseUser.city;
                        document.getElementById("browse-user-country").textContent = browseUser.country;

                        userHomeDiv.style.display = "block"; // Show the user"s Home page
                        reloadBrowseWall(email); // Load the user"s wall
                    } else {
                        browseMessage.style.color = "red";
                        browseMessage.textContent = "Something went wrong. Please try again.";
                    }
                } catch (e) {
                    console.log(e);
                }
            } else if (xhr.status === 404) {
                browseMessage.style.color = "red";
                browseMessage.textContent = "User not found";
            } else if (xhr.status === 400) {
                browseMessage.style.color = "red";
                try {
                    let response = JSON.parse(xhr.responseText);
                    if (response.message === "invalid email") {
                        browseMessage.textContent = "Must be a valid email";
                    } else {
                        browseMessage.textContent = "You are not logged in. Please log in and try again.";
                    }
                } catch (e) {
                    console.log(e);
                }
            } else if (xhr.status === 401) {
                browseMessage.style.color = "red";
                browseMessage.textContent = "You are not logged in. Please log in and try again.";
            } else if (xhr.status === 500) {
                browseMessage.style.color = "red";
                browseMessage.textContent = "Server error. Please try again later.";
            } else {
                browseMessage.style.color = "red";
                browseMessage.textContent = "Something went wrong. Please try again.";
            }
        }
    }
    xhr.send();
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
    getUserLocation((coords) => {
        data = {
            "message": message,
            "email": email,
            'lat': coords ? coords.lat : null,
            'lng': coords ? coords.lng : null
        }

        let xhr = createRequest("POST", BASE_URL + "post_message", token);
        xhr.onreadystatechange = function() {
            if (xhr.readyState === 4) {
                if (xhr.status === 201) {
                    try {
                        let response = JSON.parse(xhr.responseText);
                        if (response.success) {
                            postError.style.color = "green";
                            postError.textContent = "Message posted!";
                            document.getElementById("browse-message-input").value = ""; // Clear the input field
                            reloadBrowseWall(email); // Reload the wall to show the new message
                        } else {
                            postError.style.color = "red";
                            postError.textContent = "Something went wrong. Please try again.";
                        }
                    } catch (e) {
                        console.log(e);
                        postError.style.color = "red";
                        postError.textContent = "Something went wrong. Please try again.";
                    }
                } else if (xhr.status === 400) {
                    postError.style.color = "red";
                    postError.textContent = "Some data is either missing or invalid. Please try again.";
                } else if (xhr.status === 401) {
                    postError.style.color = "red";
                    postError.textContent = "You are not logged in. Please log in and try again.";
                } else if (xhr.status === 500) {
                    postError.style.color = "red";
                    postError.textContent = "Server error. Please try again later.";
                } else {
                    ostError.style.color = "red";
                    postError.textContent = "Something went wrong. Please try again.";
                }
            }
        }
        xhr.send(JSON.stringify(data));
    });
};

reloadBrowseWall = function() {
    let token = localStorage.getItem("token");
    let wallDiv = document.getElementById("browse-user-wall");
    let email = document.getElementById("browse-user-email").textContent;

    let xhr = createRequest("GET", BASE_URL + "get_user_messages_by_email/" + email, token);
    xhr.onreadystatechange = function() {
        if (xhr.readyState === 4) {
            if (xhr.status === 200) {
                try {
                    let response = JSON.parse(xhr.responseText);
                    if (response.success) {
                        let reponseData = response.data;
                        let senders = Object.keys(reponseData);
                        if (senders.length === 0 && wallDiv.children.length === 0) {
                            // Show "No messages" only if the wall is empty
                            wallDiv.innerHTML = "<p>No messages yet.</p>";
                            return;
                        }

                        let displayedMessageIds = new Set();
                        wallDiv.innerHTML = "";  // Clear the wall before adding messages

                        senders.forEach(sender => {
                            let messages = reponseData[sender];
                            messages.forEach(msgObj => {
                                if (!displayedMessageIds.has(msgObj.id)) {
                                    displayedMessageIds.add(msgObj.id);

                                    let messageElement = document.createElement("div");
                                    messageElement.classList.add("wall-message");
                                    messageElement.innerHTML = `<strong>${sender}:</strong> ${msgObj.msg}`;
                                    


                                    if (msgObj.lat != null && msgObj.lng != null) {
                                        // Initially show a placeholder
                                        messageElement.innerHTML += `<br><em>Location:</em> Loading...`;
                                        getAddressFromCoords(msgObj.lat, msgObj.lng, (address) => {
                                            // Replace "Loading..." with the fetched address
                                            messageElement.innerHTML = messageElement.innerHTML.replace("Loading...", address);
                                        });
                                    }
                                    wallDiv.appendChild(messageElement);
                                }
                            });
                        });
                    } else {
                        console.log("Error loading wall messages:", response.message);
                        if (wallDiv.children.length === 0) {
                            wallDiv.innerHTML = "<p>Error loading messages.</p>";
                        }
                    }
                } catch (e) {
                    console.log(e);
                }
            } else if (xhr.status === 400) {
                wallDiv.innerHTML = "<p>Error with user data.</p>";
                return;
            } else if (xhr.status === 401) {
                wallDiv.innerHTML = "<p>Error loading messages. Please log out and try again.</p>";
                return;
            } else if (xhr.status === 500) {
                wallDiv.innerHTML = "<p>Server error. Please try again later.</p>";
                return;
            } else {
                wallDiv.innerHTML = "<p>Something went wrong. Please try again.</p>";
                return;
            }
        }
    }
    xhr.send();
};

createRequest = function(method, endpoint, token) {
    let xhr = new XMLHttpRequest();
    xhr.open(method, endpoint, true);
    xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.setRequestHeader('Authorization', token);
    return xhr;
};

function getUserLocation(callback) {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const coords = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                };
                callback(coords);
            },
            (error) => {
                console.error("Geolocation error: ", error);
                callback(null);
            }
        );
    } else {
        console.error("Geolocation is not supported by this browser.");
        callback(null);
    }
};

const geoCache = {};

function getAddressFromCoords(lat, lng, callback) {
    const key = `${lat},${lng}`;
    if (geoCache[key]) {
        callback(geoCache[key]);
        return;
    }
    fetch(`https://geocode.xyz/${lat},${lng}?json=1`)
        .then(response => response.json())
        .then(data => {
            let address;
            if (data && data.staddress && data.city) {
                address = `${data.staddress}, ${data.city}`;
            } else {
                address = "Location not available";
            }
            geoCache[key] = address; // cache the result
            callback(address);
        })
        .catch(error => {
            console.error("Error fetching address:", error);
            callback("Error retrieving location");
        });
}




