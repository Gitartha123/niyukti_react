import React, { useState } from "react";
import FormLayout from "../Common/formLayout";
import loginimage from "../../assets/images/public/logo/literacy-tree.png";
import Button from "../Button/Button";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { setCredentials } from "../../redux/slices/authSlice";

import { User, Lock } from "lucide-react";
import FormInput from "./ForminputText";
import { login } from "../../api/userManagementApi";

const Loginform: React.FC = () => {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        
        try {
            const response = await login(username, password);
            console.log("Login Success:", response);
            
            // The backend sends back the user object along with the token in cookies
            if (response.user) {
                // Update Redux state with the new user
                dispatch(setCredentials(response.user));
                
                // Redirect to the dashboard
                navigate("/dashboard");
            }
        } catch (err: any) {
            console.error(err);
            setError(err?.response?.data?.message || "Login failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <FormLayout
            title="Login to continue"
            subtitle="New Users ? Click here for Registration"
            image={loginimage}
            width="max-w-5xl"
        >
            <form className="space-y-5" onSubmit={handleSubmit}>
                {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative">
                        <span className="block sm:inline">{error}</span>
                    </div>
                )}
                <FormInput
                    label="Username"
                    name="username"
                    type="text"
                    placeholder="Enter username"
                    icon={User}
                    value={username}
                    onChange={(e: any) => setUsername(e.target.value)}
                />

                <FormInput
                    label="Password"
                    name="password"
                    type="password"
                    placeholder="Enter password"
                    icon={Lock}
                    value={password}
                    onChange={(e: any) => setPassword(e.target.value)}
                />

                <div className="flex justify-end">
                    <button
                        type="button"
                        className="
                            text-sm
                            text-blue-600
                            dark:text-blue-400
                            hover:underline
                        "
                    >
                        Forgot password?
                    </button>
                </div>

                <Button text={loading ? "Logging in..." : "Login"} disabled={loading} />

            </form>
        </FormLayout>
    );
};

export default Loginform;