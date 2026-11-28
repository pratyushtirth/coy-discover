
import { getDatabase, saveDatabase } from "./db";

const profiles = [
  { name: "Aarav", age: 23, bio: "Coffee, sunsets and meaningful conversations.", city: "Bangalore", college: "Christ University", interests: ["Travel", "Music", "Photography"] },
  { name: "Ananya", age: 22, bio: "Book lover with a serious coffee addiction.", city: "Bangalore", college: "Mount Carmel College", interests: ["Books", "Art", "Coffee"] },
  { name: "Rohan", age: 24, bio: "Weekend explorer and amateur photographer.", city: "Mumbai", college: "Mumbai University", interests: ["Travel", "Fitness", "Movies"] },
  { name: "Isha", age: 23, bio: "Looking for someone who laughs at bad jokes.", city: "Delhi", college: "Delhi University", interests: ["Comedy", "Music", "Food"] },
  { name: "Kabir", age: 25, bio: "Music enthusiast. Always discovering new artists.", city: "Pune", college: "Symbiosis", interests: ["Music", "Gaming", "Travel"] },
  { name: "Meera", age: 21, bio: "Artist by day, dreamer by night.", city: "Bangalore", college: "Srishti Manipal", interests: ["Art", "Dance", "Books"] },
  { name: "Aditya", age: 24, bio: "Gym, football and a little bit of coding.", city: "Hyderabad", college: "BITS Pilani", interests: ["Fitness", "Football", "Technology"] },
  { name: "Diya", age: 22, bio: "Sunshine mixed with a little bit of chaos.", city: "Mumbai", college: "NMIMS", interests: ["Fashion", "Travel", "Food"] },
  { name: "Vihaan", age: 23, bio: "Adventure seeker and mountain lover.", city: "Delhi", college: "NSUT", interests: ["Hiking", "Photography", "Travel"] },
  { name: "Sara", age: 24, bio: "Finding beauty in the little things.", city: "Bangalore", college: "Jain University", interests: ["Photography", "Art", "Music"] },
  { name: "Arjun", age: 25, bio: "Football is life. Everything else is secondary.", city: "Chennai", college: "IIT Madras", interests: ["Football", "Movies", "Fitness"] },
  { name: "Kiara", age: 23, bio: "Foodie who loves exploring new places.", city: "Pune", college: "Fergusson College", interests: ["Food", "Travel", "Cooking"] },
  { name: "Dev", age: 22, bio: "Tech geek with a creative side.", city: "Hyderabad", college: "IIIT Hyderabad", interests: ["Technology", "Gaming", "Music"] },
  { name: "Riya", age: 21, bio: "Dancing through life, one song at a time.", city: "Delhi", college: "Miranda House", interests: ["Dance", "Music", "Fashion"] },
  { name: "Karan", age: 24, bio: "Long drives and even longer conversations.", city: "Mumbai", college: "Thadomal Shahani", interests: ["Cars", "Travel", "Movies"] },
  { name: "Tara", age: 22, bio: "Nature lover and weekend trekker.", city: "Bangalore", college: "Mount Carmel College", interests: ["Nature", "Hiking", "Books"] },
  { name: "Neel", age: 23, bio: "I make playlists for every mood.", city: "Pune", college: "MIT-WPU", interests: ["Music", "Technology", "Coffee"] },
  { name: "Anika", age: 24, bio: "Passionate about design and storytelling.", city: "Mumbai", college: "NIFT Mumbai", interests: ["Design", "Art", "Travel"] },
  { name: "Reyansh", age: 22, bio: "Cricket, chai and spontaneous plans.", city: "Delhi", college: "Amity University", interests: ["Cricket", "Food", "Travel"] },
  { name: "Mira", age: 23, bio: "A little introverted, a lot adventurous.", city: "Chennai", college: "Loyola College", interests: ["Books", "Travel", "Photography"] },
  { name: "Ishaan", age: 25, bio: "Startup enthusiast and fitness addict.", city: "Bangalore", college: "RV College of Engineering", interests: ["Startups", "Fitness", "Technology"] },
  { name: "Naina", age: 21, bio: "Dancing, painting and everything creative.", city: "Pune", college: "Symbiosis", interests: ["Art", "Dance", "Movies"] },
  { name: "Yash", age: 24, bio: "Anime fan and aspiring chef.", city: "Hyderabad", college: "Osmania University", interests: ["Anime", "Cooking", "Gaming"] },
  { name: "Sana", age: 23, bio: "Collecting memories, not things.", city: "Mumbai", college: "St. Xavier's College", interests: ["Travel", "Fashion", "Food"] },
  { name: "Atharv", age: 22, bio: "Always up for a badminton match.", city: "Delhi", college: "DTU", interests: ["Badminton", "Fitness", "Music"] },
  { name: "Zoya", age: 24, bio: "Films, poetry and midnight conversations.", city: "Bangalore", college: "Christ University", interests: ["Movies", "Poetry", "Books"] },
  { name: "Dhruv", age: 23, bio: "Exploring the world one trip at a time.", city: "Chennai", college: "SRM University", interests: ["Travel", "Photography", "Cricket"] },
  { name: "Myra", age: 22, bio: "Coffee first, everything else later.", city: "Pune", college: "FLAME University", interests: ["Coffee", "Books", "Art"] },
  { name: "Neil", age: 25, bio: "Passionate about music and good conversations.", city: "Mumbai", college: "NMIMS", interests: ["Music", "Technology", "Travel"] },
  { name: "Aisha", age: 23, bio: "Here for genuine connections and good vibes.", city: "Bangalore", college: "Jain University", interests: ["Dance", "Food", "Photography"] },
];

const likedUserProfileIds = new Set([2, 5, 8, 12, 17, 21, 26, 29]);

export async function seedProfiles(): Promise<void> {
  const db = await getDatabase();

  const result = db.exec("SELECT COUNT(*) AS count FROM profiles");
  const count = Number(result[0]?.values[0]?.[0] ?? 0);

  if (count > 0) return;

  const statement = db.prepare(`
    INSERT INTO profiles (
      name, age, photo, bio, city, college, interests, liked_user
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  try {
    profiles.forEach((profile, index) => {
      const id = index + 1;

      statement.run([
        profile.name,
        profile.age,
        `https://i.pravatar.cc/500?img=${id}`,
        profile.bio,
        profile.city,
        profile.college,
        JSON.stringify(profile.interests),
        likedUserProfileIds.has(id) ? 1 : 0,
      ]);
    });
  } finally {
    statement.free();
  }

  saveDatabase();

  console.log(`Seeded ${profiles.length} mock profiles.`);
}
