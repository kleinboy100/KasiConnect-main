import { collection, doc, writeBatch } from "firebase/firestore";
import { db } from "../../firebaseConfig";

// These are the categories currently hardcoded in your app.
// We will upload them to Firestore.
// NOTE: The 'image' field here is a local require path. For a real app,
// you would upload these images to Firebase Storage and store the public URL instead.
// For now, we will just store the name.
const categoriesToUpload = [
  {
    name: "Food and Catering",
    // image: "URL_to_food_image_in_firebase_storage"
  },
  {
    name: "Hair and Beauty",
  },
  {
    name: "Domestic Help",
  },
  {
    name: "Tutor",
  },
  {
    name: "Events",
  },
  {
    name: "Maintenance",
  },
  {
    name: "Plumbing", // Added from another file
  },
];

export const populateCategories = async () => {
  const batch = writeBatch(db);
  const categoriesCollection = collection(db, "categories");

  categoriesToUpload.forEach((category) => {
    const docRef = doc(categoriesCollection, category.name); // Use category name as document ID
    batch.set(docRef, { name: category.name });
  });

  await batch.commit();
  console.log("✅ Categories have been populated in Firestore!");
};