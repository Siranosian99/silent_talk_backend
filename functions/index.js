const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const admin = require("firebase-admin");

admin.initializeApp();

exports.sendChatNotification = onDocumentCreated(
  "chats/{chatId}/messages/{messageId}",
  async (event) => {

    console.log("🔥 TRIGGER WORKING");

    const data = event.data.data();
    if (!data) return;

    const { senderId, receiverId, message } = data;

    const receiverDoc = await admin.firestore()
      .collection("users")
      .doc(receiverId)
      .get();

    const token = receiverDoc.data()?.token;

    if (!token) return;

    await admin.messaging().send({
      token,
      notification: {
        title: "New Message",
        body: message,
      },
      data: {
        senderId,
        receiverId
      }
    });

    return;
  }
);

