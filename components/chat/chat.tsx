import React from "react";
import { Button } from "../ui/button";
import { ArrowUp } from "lucide-react";

const Chat = () => {
  return (
    <div className="flex-1 max-w-[30%] w-full border-l p-5 flex flex-col">
      <div className="flex-1"></div>

      <div className=" rounded-md border flex flex-col p-3">
        <textarea
          name="chat-input"
          id="chat-input"
          className=" focus:outline-none border-none resize-none"
          placeholder="Type here..."
        ></textarea>

        <div className="flex items-center justify-end">
          <Button size={"icon"}>
            <ArrowUp size={4} />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Chat;
