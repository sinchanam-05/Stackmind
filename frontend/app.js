const app = angular.module("StackMindApp", []);

app.controller("DashboardController", [
  "$scope",
  "$http",
  function ($scope, $http) {
    $scope.queries = [];
    $scope.searchQuery = "";
    const API_URL = "http://localhost:3000/api/queries";

    // Function to fetch the data from the Express backend
    $scope.fetchQueries = function () {
      $http.get(API_URL).then(
        function (response) {
          $scope.queries = response.data.map((query) => ({
            ...query,
            snippet: query.snippet || "Loading or not captured yet...",
          }));
          console.log("Knowledge base loaded:", $scope.queries);
        },
        function (error) {
          // Error
          console.error("Failed to load queries:", error);
        }
      );
    };

    // Load data when the controller starts
    $scope.fetchQueries();
  },
]);
