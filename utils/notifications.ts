
import { getToken } from "firebase/messaging";
import { messaging } from "../firebase";

export const requestForToken = () => {
    return getToken(messaging, { vapidKey: "BLc0rqugYtlhnEKDXDWSDRIkyCsSyCvBZX7RQgxGQ6EO6AHgkG2LoJH0eDuXQ62xw1yP3qswBiyc4pVv0pUKJSk" })
        .then((currentToken) => {
            if (currentToken) {
                console.log("current token for client: ", currentToken);
                // Perform any other neccessary action with the token
            } else {
                // Show permission request UI
                console.log("No registration token available. Request permission to generate one.");
            }
        })
        .catch((err) => {
            console.log("An error occurred while retrieving token. ", err);
        });
};
