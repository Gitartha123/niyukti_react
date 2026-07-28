import FormLayout from "../Common/formLayout";
import loginimage from "../../assets/images/public/logo/literacy-tree.png";
import Button from "../Button/Button";

import { User, Lock } from "lucide-react";
import FormInput from "./ForminputText";

const Loginform: React.FC = () => {
    return (
        <FormLayout
            title="Login to continue"
            subtitle="New Users ? Click here for Registration"
            image={loginimage}
            width="max-w-5xl"
        >
            <form className="space-y-5">

                <FormInput
                    label="Username"
                    name="username"
                    type="text"
                    placeholder="Enter username"
                    icon={User}
                />

                <FormInput
                    label="Password"
                    name="password"
                    type="password"
                    placeholder="Enter password"
                    icon={Lock}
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

                <Button text="Login" />

            </form>
        </FormLayout>
    );
};

export default Loginform;