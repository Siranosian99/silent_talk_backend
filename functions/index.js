const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const admin = require("firebase-admin");

admin.initializeApp();

exports.sendChatNotification = onDocumentCreated(
  "chats/{chatId}/messages/{messageId}",
  async (event) => {

    console.log("🔥 TRIGGER WORKING");

    const data = event.data?.data();

    if (!data) {
      console.log("❌ No data found");
      return;
    }

    const { senderId, receiverId, message } = data;

    if (!senderId || !receiverId) {
      console.log("❌ Missing senderId or receiverId");
      return;
    }

    if (senderId === receiverId) {
      console.log("⚠️ Same user, skipping notification");
      return;
    }

    const receiverDoc = await admin.firestore()
      .collection("users")
      .doc(receiverId)
      .get();

    if (!receiverDoc.exists) {
      console.log("❌ Receiver not found");
      return;
    }

    const receiverData = receiverDoc.data();

    const isNotification = receiverData?.isNotification ?? true;
    const token = receiverData?.token;

    if (!isNotification) {
      console.log("🔕 Notifications disabled");
      return;
    }

    if (!token) {
      console.log("❌ No FCM token found");
      return;
    }

    const senderDoc = await admin.firestore()
      .collection("users")
      .doc(senderId)
      .get();

    const senderName =
      senderDoc.exists && senderDoc.data()?.userName
        ? senderDoc.data().userName
        : "New Message";

    const safeMessage = message || "";

    console.log("📤 Sending FCM:", {
      title: senderName,
      body: safeMessage
    });

    try {
      await admin.messaging().send({
        token,

        notification: {
          title: senderName,
          body: safeMessage,
        },

        data: {
          senderId: senderId || "",
          receiverId: receiverId || "",
          route: "chat",
        },
      });

      console.log("✅ Notification sent successfully");

    } catch (error) {
      console.error("❌ FCM ERROR:", error);
    }

    return;
  }
);

// const { onDocumentCreated } = require("firebase-functions/v2/firestore");
// const admin = require("firebase-admin");

// admin.initializeApp();

// exports.sendChatNotification = onDocumentCreated(
//   "chats/{chatId}/messages/{messageId}",
//   async (event) => {

//     console.log("🔥 TRIGGER WORKING");

//     const data = event.data?.data();

//     if (!data) {
//       console.log("❌ No data found");
//       return;
//     }

//     const { senderId, receiverId, message } = data;

//     console.log("📦 MESSAGE DATA:", data);

//     // safety check
//     if (!senderId || !receiverId) {
//       console.log("❌ Missing senderId or receiverId");
//       return;
//     }

//     if (senderId === receiverId) {
//       console.log("⚠️ Same user, skipping notification");
//       return;
//     }

//     // receiver
//     const receiverDoc = await admin.firestore()
//       .collection("users")
//       .doc(receiverId)
//       .get();

//     if (!receiverDoc.exists) {
//       console.log("❌ Receiver not found");
//       return;
//     }

//     const token = receiverDoc.data()?.token;

//     if (!token) {
//       console.log("❌ No FCM token found");
//       return;
//     }

//     // sender
//     const senderDoc = await admin.firestore()
//       .collection("users")
//       .doc(senderId)
//       .get();

//     const senderName =
//       senderDoc.exists && senderDoc.data()?.userName
//         ? senderDoc.data().userName
//         : "New Message";

//     const safeMessage = message || "";

//     console.log("📤 Sending FCM:", {
//       title: senderName,
//       body: safeMessage
//     });
// const isNotification = receiverDoc.data()?.isNotification ?? true;
//     try {
//       if (!receiverDoc.data()?.isNotification) return;
//       await admin.messaging().send({
//         token,

//         notification: {
//           title: senderName,
//           body: safeMessage,
//         },

//         data: {
//           senderId: senderId || "",
//           receiverId: receiverId || "",
//           route: "chat",
//         },
//       });

//       console.log("✅ Notification sent successfully");

//     } catch (error) {
//       console.error("❌ FCM ERROR:", error);
//     }

//     return;
//   }
// );