import { client } from "./axios"

export async function SetEmailAsRead(emailId) {
    // Send a POST request to backend to set email as read
    return client.post(
        "/setemailasread/",
        {
            emailId: emailId
        }
    ).then(function () {
        return true
    }).catch(function () {
        return false
    })
}

export async function SendEmail(subject, content, receiverId) {
    // Send a POST request to backend to send email/chat
    return client.post(
        "/sendchat/",
        {
            subject: subject,
            content: content,
            receiverId: receiverId
        }
    ).then(async function () {
        return true
    }).catch(function () {
        return false
    })
}

export async function GetEmailsSentToEmployeeList() {
    // Send a GET request to get emails sent to user
    return client.get("/getemails/", {
    })
        .then(function (res) {
            return res.data
        })
        .catch(function () {
            return []
        });
}