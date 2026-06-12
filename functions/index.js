const functions = require("firebase-functions");
const admin = require("firebase-admin");

admin.initializeApp();

exports.sendChatNotification = functions.firestore
  .document("chats/{chatId}/messages/{messageId}")
  .onCreate(async (snap, context) => {
    try {
      const data = snap.data();

      if (!data) {
        console.log("Mesaj verisi bulunamadı.");
        return null;
      }

      const senderId = data.senderId;
      const receiverId = data.receiverId;
      const message = data.message || "";

      console.log("Yeni mesaj:", data);

      // Kendine notification gönderme
      if (senderId === receiverId) {
        return null;
      }

      // Receiver bilgisini al
      const userDoc = await admin
        .firestore()
        .collection("users")
        .doc(receiverId)
        .get();

      if (!userDoc.exists) {
        console.log("Receiver bulunamadı:", receiverId);
        return null;
      }

      const userData = userDoc.data();
      const token = userData?.token;

      if (!token) {
        console.log("FCM token bulunamadı:", receiverId);
        return null;
      }

      // İstersen sender adını da çekebilirsin
      const senderDoc = await admin
        .firestore()
        .collection("users")
        .doc(senderId)
        .get();

      const senderName = senderDoc.exists
        ? senderDoc.data()?.userName || "Yeni Mesaj"
        : "Yeni Mesaj";

      const payload = {
        token: token,
        notification: {
          title: senderName,
          body: message,
        },
        data: {
          route: "chat",
          senderId: senderId,
          receiverId: receiverId,
        },
        android: {
          priority: "high",
          notification: {
            channelId: "channel_id",
          },
        },
      };

      const response = await admin.messaging().send(payload);

      console.log("Notification gönderildi:", response);

      return null;
    } catch (error) {
      console.error("Notification hatası:", error);
      return null;
    }
  });
