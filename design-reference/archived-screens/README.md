# Archived screens

Hidden because the app is doctor-only. They are outside `src/`, so lint, Metro and the tests ignore them.
To bring one back: move it into `src/screens` (RoleSelector into `src/components`), register the route in
`AppNavigator`, add its drawer row and `ROUTE_ITEM` entry in `AppDrawerContent`.

- TeamScreen, CreateUserScreen, UpdateUserScreen (admin user management), RoleSelector (their role picker)
- SearchProcedureScreen (procedure search, hidden for now)
