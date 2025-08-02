import { createContext, useState } from "react";
import runChat from "../config/gemini";

export const Context = createContext();

const ContextProvider = (props) => {
    
    const [prevPrompts, setPrevPrompts] = useState([]);
    const [input, setInput] = useState("");
    const [recentPrompt, setRecentPrompt] = useState("");
    const [showResult, setShowResult] = useState(false)
    const [loading, setLoading] = useState(false)
    const [resultData, setResultData] = useState("")


    function delayPara(index, nextWord) {
        setTimeout(function () {// Delay the addition of each word to the resultData state
            setResultData(prev => prev + nextWord)
        }, 75 * index);// Adjust the delay time as needed
        // 75 milliseconds per word
    }

    const onSent = async (prompt) => {

        setResultData("")
        setLoading(true)
        setShowResult(true)
        let response;
        if (prompt !== undefined) {
            response = await runChat(prompt);
            setRecentPrompt(prompt)
        }
        else {
            setPrevPrompts(prev => [...prev, input]);
            setRecentPrompt(input)
            response = await runChat(input);
        }
        let responseArray = response.split('**');
        let newArray = "";
        for (let i = 0; i < responseArray.length; i++) {
            if (i === 0 || i % 2 !== 1) {
                newArray += responseArray[i]// If the index is even, add the text as is
            }
            else {
                newArray += "<b>" + responseArray[i] + "</b>"//
            }
        }
        console.log(newArray);
        responseArray = newArray.split('*').join("</br>").split(" "); // Split the response into words
        for (let i = 0; i < responseArray.length; i++) { // Iterate through each word
            const nextWord = responseArray[i];// Get the next word
            // Use setTimeout to delay the addition of each word to the resultData state
            delayPara(i, nextWord + " ")
        }
        setLoading(false);
        setInput("")
    }

    const newChat = async () => {
        setLoading(false);
        setShowResult(false);
    }

    const contextValue = {
        prevPrompts,
        setPrevPrompts,
        onSent,
        setRecentPrompt,
        recentPrompt,
        showResult,
        loading,
        resultData,
        input,
        setInput,
        newChat
    }

    return (
        <Context.Provider value={contextValue}>
            {props.children}
        </Context.Provider>
    )
}

export default ContextProvider;