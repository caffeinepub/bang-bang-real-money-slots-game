import List "mo:core/List";
import Map "mo:core/Map";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Order "mo:core/Order";

actor {
  type Role = {
    #parent;
    #child;
    #other : Text;
  };

  type FamilyMember = {
    id : Nat;
    name : Text;
    avatar : Text;
    role : Role;
  };

  type FamilyProfile = {
    id : Nat;
    name : Text;
    members : [FamilyMember];
  };

  type Chore = {
    id : Nat;
    title : Text;
    assignedTo : Nat; // FamilyMember id
    dueDate : Time.Time;
    completed : Bool;
  };

  type Event = {
    id : Nat;
    title : Text;
    date : Time.Time;
    time : Text;
    assignedTo : ?Nat; // FamilyMember id
  };

  type MoodEntry = {
    memberId : Nat;
    mood : Text;
    date : Time.Time;
  };

  type MealSuggestion = {
    id : Nat;
    meal : Text;
    suggestedBy : Nat; // FamilyMember id
    date : Time.Time;
    votes : Nat;
  };

  type ShoppingItem = {
    id : Nat;
    name : Text;
    quantity : Nat;
    purchased : Bool;
  };

  // Storage
  var nextId = 0;
  func generateId() : Nat {
    let id = nextId;
    nextId += 1;
    id;
  };

  let familyProfiles = Map.empty<Nat, FamilyProfile>();
  let familyMembers = Map.empty<Nat, FamilyMember>();
  let chores = Map.empty<Nat, Chore>();
  let events = Map.empty<Nat, Event>();
  let meals = Map.empty<Nat, MealSuggestion>();
  let shoppingList = Map.empty<Nat, ShoppingItem>();
  let moods = List.empty<MoodEntry>();

  // Family Profiles
  public shared ({ caller }) func createFamilyProfile(name : Text) : async Nat {
    let id = generateId();
    let profile : FamilyProfile = {
      id;
      name;
      members = [];
    };
    familyProfiles.add(id, profile);
    id;
  };

  public shared ({ caller }) func addFamilyMember(familyId : Nat, name : Text, avatar : Text, role : Role) : async Nat {
    let memberId = generateId();
    let member : FamilyMember = {
      id = memberId;
      name;
      avatar;
      role;
    };
    familyMembers.add(memberId, member);

    switch (familyProfiles.get(familyId)) {
      case (null) { Runtime.trap("Family profile not found") };
      case (?profile) {
        let updatedMembers = profile.members.concat([member]);
        let updatedProfile : FamilyProfile = { profile with members = updatedMembers };
        familyProfiles.add(familyId, updatedProfile);
      };
    };
    memberId;
  };

  public query ({ caller }) func getFamilyProfile(id : Nat) : async FamilyProfile {
    switch (familyProfiles.get(id)) {
      case (null) { Runtime.trap("Family profile not found") };
      case (?profile) { profile };
    };
  };

  // Chores
  public shared ({ caller }) func createChore(title : Text, assignedTo : Nat, dueDate : Time.Time) : async Nat {
    let id = generateId();
    let chore : Chore = {
      id;
      title;
      assignedTo;
      dueDate;
      completed = false;
    };
    chores.add(id, chore);
    id;
  };

  public shared ({ caller }) func markChoreComplete(id : Nat) : async () {
    switch (chores.get(id)) {
      case (null) { Runtime.trap("Chore not found") };
      case (?chore) {
        let updatedChore : Chore = { chore with completed = true };
        chores.add(id, updatedChore);
      };
    };
  };

  public query ({ caller }) func getChoresByMember(memberId : Nat) : async [Chore] {
    chores.values().toArray().filter(func(chore) { chore.assignedTo == memberId });
  };

  // Events
  public shared ({ caller }) func createEvent(title : Text, date : Time.Time, time : Text, assignedTo : ?Nat) : async Nat {
    let id = generateId();
    let event : Event = {
      id;
      title;
      date;
      time;
      assignedTo;
    };
    events.add(id, event);
    id;
  };

  public query ({ caller }) func getEventsInRange(startDate : Time.Time, endDate : Time.Time) : async [Event] {
    events.values().toArray().filter(
      func(event) {
        event.date >= startDate and event.date <= endDate
      }
    );
  };

  // Mood Tracking
  public shared ({ caller }) func logMood(memberId : Nat, mood : Text) : async () {
    let entry : MoodEntry = {
      memberId;
      mood;
      date = Time.now();
    };
    moods.add(entry);
  };

  public query ({ caller }) func getTodayMoods() : async [MoodEntry] {
    let today = Time.now();
    moods.toArray().filter(
      func(entry) {
        // Simple day comparison, could be improved
        entry.date / (24 * 60 * 60 * 1000000000) == today / (24 * 60 * 60 * 1000000000);
      }
    );
  };

  // Meal Voting
  public shared ({ caller }) func suggestMeal(meal : Text, suggestedBy : Nat, date : Time.Time) : async Nat {
    let id = generateId();
    let suggestion : MealSuggestion = {
      id;
      meal;
      suggestedBy;
      date;
      votes = 0;
    };
    meals.add(id, suggestion);
    id;
  };

  public shared ({ caller }) func voteMeal(mealId : Nat) : async () {
    switch (meals.get(mealId)) {
      case (null) { Runtime.trap("Meal suggestion not found") };
      case (?suggestion) {
        let updatedSuggestion : MealSuggestion = { suggestion with votes = suggestion.votes + 1 };
        meals.add(mealId, updatedSuggestion);
      };
    };
  };

  module MealSuggestion {
    public func compareByVotes(a : MealSuggestion, b : MealSuggestion) : Order.Order {
      if (a.votes > b.votes) { #less } else if (a.votes < b.votes) { #greater } else {
        #equal;
      };
    };
  };

  public query ({ caller }) func getWinningMeal(date : Time.Time) : async ?MealSuggestion {
    let suggestions = meals.values().toArray().filter(
      func(s) {
        s.date / (24 * 60 * 60 * 1000000000) == date / (24 * 60 * 60 * 1000000000)
      }
    );
    if (suggestions.size() == 0) { return null };
    ?suggestions.sort(MealSuggestion.compareByVotes)[0];
  };

  // Shopping List
  public shared ({ caller }) func addShoppingItem(name : Text, quantity : Nat) : async Nat {
    let id = generateId();
    let item : ShoppingItem = {
      id;
      name;
      quantity;
      purchased = false;
    };
    shoppingList.add(id, item);
    id;
  };

  public shared ({ caller }) func markItemPurchased(id : Nat) : async () {
    switch (shoppingList.get(id)) {
      case (null) { Runtime.trap("Item not found") };
      case (?item) {
        let updatedItem : ShoppingItem = { item with purchased = true };
        shoppingList.add(id, updatedItem);
      };
    };
  };

  public shared ({ caller }) func removeItem(id : Nat) : async () {
    if (not shoppingList.containsKey(id)) { Runtime.trap("Item not found") };
    shoppingList.remove(id);
  };

  public query ({ caller }) func getShoppingList() : async [ShoppingItem] {
    shoppingList.values().toArray();
  };
};
