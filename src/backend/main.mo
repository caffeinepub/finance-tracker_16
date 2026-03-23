import List "mo:core/List";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Runtime "mo:core/Runtime";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import Int "mo:core/Int";
import Float "mo:core/Float";
import Iter "mo:core/Iter";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Types
  type Deposit = {
    bankName : Text;
    amount : Float;
    interestRate : Float;
    startDate : Int;
    endDate : Int;
    notes : ?Text;
    owner : Principal;
  };

  type Credit = {
    name : Text;
    bankName : Text;
    totalAmount : Float;
    monthlyPayment : Float;
    paymentDayOfMonth : Nat;
    endDate : Int;
    notes : ?Text;
    owner : Principal;
  };

  type UtilityService = {
    name : Text;
    monthlyAmount : Float;
    dueDayOfMonth : Nat;
    owner : Principal;
    isActive : Bool;
  };

  type UtilityPaymentRecord = {
    year : Nat;
    month : Nat;
    amountPaid : Float;
    paymentDate : Int;
  };

  type UtilityPayment = {
    serviceId : Nat;
    paymentDate : Int;
    amount : Float;
    month : Nat;
    year : Nat;
    owner : Principal;
  };

  public type UserProfile = {
    username : Text;
    // Add other user metadata if needed
  };

  module Deposit {
    public func compare(d1 : Deposit, d2 : Deposit) : Order.Order {
      switch (Text.compare(d1.bankName, d2.bankName)) {
        case (#equal) { Float.compare(d1.amount, d2.amount) };
        case (order) { order };
      };
    };
  };

  module Credit {
    public func compare(c1 : Credit, c2 : Credit) : Order.Order {
      switch (Text.compare(c1.name, c2.name)) {
        case (#equal) { Float.compare(c1.totalAmount, c2.totalAmount) };
        case (order) { order };
      };
    };
  };

  module UtilityService {
    public func compare(u1 : UtilityService, u2 : UtilityService) : Order.Order {
      Text.compare(u1.name, u2.name);
    };
  };

  module UtilityPayment {
    public func compare(p1 : UtilityPayment, p2 : UtilityPayment) : Order.Order {
      Int.compare(p1.paymentDate, p2.paymentDate);
    };
  };

  // Persistent storage
  let deposits = Map.empty<Principal, List.List<Deposit>>();
  let credits = Map.empty<Principal, List.List<Credit>>();
  let utilityServices = Map.empty<Principal, List.List<UtilityService>>();
  let utilityPayments = Map.empty<Principal, List.List<UtilityPayment>>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // User profile management
  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  // CRUD operations for deposits
  public shared ({ caller }) func createDeposit(deposit : Deposit) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create deposits");
    };
    let userDeposits = switch (deposits.get(caller)) {
      case (null) { List.empty<Deposit>() };
      case (?list) { list };
    };
    let newDeposit : Deposit = {
      deposit with owner = caller;
    };
    userDeposits.add(newDeposit);
    deposits.add(caller, userDeposits);
  };

  public query ({ caller }) func getUserDeposits() : async [Deposit] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access deposits");
    };
    switch (deposits.get(caller)) {
      case (null) { [] };
      case (?userDeposits) { userDeposits.toArray().sort() };
    };
  };

  // CRUD operations for credits
  public shared ({ caller }) func createCredit(credit : Credit) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create credits");
    };
    let userCredits = switch (credits.get(caller)) {
      case (null) { List.empty<Credit>() };
      case (?list) { list };
    };
    let newCredit : Credit = {
      credit with owner = caller;
    };
    userCredits.add(newCredit);
    credits.add(caller, userCredits);
  };

  public query ({ caller }) func getUserCredits() : async [Credit] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access credits");
    };
    switch (credits.get(caller)) {
      case (null) { [] };
      case (?userCredits) { userCredits.toArray().sort() };
    };
  };

  // CRUD operations for utility services
  public shared ({ caller }) func createUtilityService(service : UtilityService) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create utility services");
    };
    let userServices = switch (utilityServices.get(caller)) {
      case (null) { List.empty<UtilityService>() };
      case (?list) { list };
    };
    let newService : UtilityService = {
      service with owner = caller;
      isActive = true;
    };
    userServices.add(newService);
    utilityServices.add(caller, userServices);
  };

  public query ({ caller }) func getUserUtilityServices() : async [UtilityService] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access utility services");
    };
    switch (utilityServices.get(caller)) {
      case (null) { [] };
      case (?userServices) { userServices.toArray().sort() };
    };
  };

  // Utility payments
  public shared ({ caller }) func recordUtilityPayment(payment : UtilityPayment) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can record utility payments");
    };
    let userPayments = switch (utilityPayments.get(caller)) {
      case (null) { List.empty<UtilityPayment>() };
      case (?list) { list };
    };
    let newPayment : UtilityPayment = {
      payment with owner = caller;
    };
    userPayments.add(newPayment);
    utilityPayments.add(caller, userPayments);
  };

  public query ({ caller }) func getUserUtilityPayments() : async [UtilityPayment] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access utility payments");
    };
    switch (utilityPayments.get(caller)) {
      case (null) { [] };
      case (?userPayments) { userPayments.toArray().sort() };
    };
  };

  // Get all items due within 4 days (credits payments and utility payments)
  public query ({ caller }) func getUpcomingPayments() : async [Text] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access upcoming payments");
    };
    let upcomingPayments = List.empty<Text>();
    let todayTimestamp = Time.now();
    let today = Utilities.timestampToDayOfMonth(todayTimestamp);

    // Check credits
    switch (credits.get(caller)) {
      case (null) {};
      case (?userCredits) {
        for (credit in userCredits.values()) {
          let remainingDays = if (credit.paymentDayOfMonth >= today) {
            credit.paymentDayOfMonth - today;
          } else {
            31 - today + credit.paymentDayOfMonth;
          };
          if (remainingDays <= 4) {
            upcomingPayments.add(
              "Credit payment: " # credit.name # " - Amount: " # credit.monthlyPayment.toText()
              # " due in " # remainingDays.toText() # " days"
            );
          };
        };
      };
    };

    // Check utilities
    switch (utilityServices.get(caller)) {
      case (null) {};
      case (?userServices) {
        for (service in userServices.values()) {
          let remainingDays = if (service.dueDayOfMonth >= today) {
            service.dueDayOfMonth - today;
          } else {
            31 - today + service.dueDayOfMonth;
          };
          if (remainingDays <= 4) {
            upcomingPayments.add(
              "Utility payment: " # service.name # " - Amount: " # service.monthlyAmount.toText()
              # " due in " # remainingDays.toText() # " days"
            );
          };
        };
      };
    };

    upcomingPayments.toArray();
  };

  // Utility functions for time and date conversions
  module Utilities {
    public func timestampToDayOfMonth(timestamp : Int) : Nat {
      let secondsInDay = 86400;
      let days = timestamp / (secondsInDay * 1_000_000_000);
      Int.abs(days % 31) + 1;
    };
  };
};
