import { memo } from "react";

function AllNodeData({ folders, value, onChange, id }) {
    return (
        <select id={id} value={value} onChange={(event) => onChange(event.target.value)} required>
            <option value="" disabled>Select a destination folder</option>
            {folders.map((folder) => (
                <option key={folder.id} value={folder.id} disabled={!folder.canMove}>
                    {folder.name}
                </option>
            ))}
        </select>
    );
}

export default memo(AllNodeData);
