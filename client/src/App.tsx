import { Route, Switch } from "wouter";
import Protected from "./_core/Protected";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import NewListing from "./pages/NewListing";
import ListingDetail from "./pages/ListingDetail";
import MyListings from "./pages/MyListings";

export default function App() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/new">
        <Protected>
          <NewListing />
        </Protected>
      </Route>
      <Route path="/listing/:id" component={ListingDetail} />
      <Route path="/my">
        <Protected>
          <MyListings />
        </Protected>
      </Route>
      <Route>
        {() => (
          <div className="glass mx-auto mt-20 max-w-md rounded-[2rem] p-10 text-center">
            <p className="mb-2 text-4xl">🐟</p>
            <p className="font-bold">الصفحة مو موجودة</p>
          </div>
        )}
      </Route>
    </Switch>
  );
}
