import React, { useState, useEffect } from "react";
import FormSelect from "../../Forms/ForminputSelect";
import { getUserLevels } from "../../../api/managedataApi";

interface SelectUserLevelformProps {
    selectedLevel: string;
    onSelectLevel: (level: string) => void;
}

const SelectUserLevelform: React.FC<SelectUserLevelformProps> = ({ selectedLevel, onSelectLevel }) => {
    const [userLevels, setUserLevels] = useState<any[]>([]);

    useEffect(() => {
        const fetchUserLevels = async () => {
            try {
                const levels = await getUserLevels();
                setUserLevels(levels);
            } catch (error) {
                console.error("Failed to fetch user levels:", error);
            }
        };
        fetchUserLevels();
    }, []);

    return (
        <div>
            <h2 className="text-xl font-semibold text-slate-800 dark:text-white mb-4">
                Select User Level
            </h2>
            <div className="space-y-4">
                <FormSelect
                    label="User Level"
                    name="userLevel"
                    value={selectedLevel}
                    onChange={(e) => onSelectLevel(e.target.value)}
                    required
                >
                    <option value="" disabled>Select User Level</option>
                    {userLevels.map((level) => (
                        <option key={level.level_id} value={level.level_id}>
                            {level.level_name}
                        </option>
                    ))}
                </FormSelect>
            </div>
        </div>
    );
};

export default SelectUserLevelform;
