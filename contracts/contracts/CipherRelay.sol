// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
contract CipherRelay {
    struct Message { address sender; address recipient; string content; uint256 sentAt; bool isPrivate; }
    Message[] private messages;
    mapping(address => uint256[]) public inbox;
    mapping(address => uint256[]) public sent;
    function sendMsg(address recipient, string calldata content, bool isPrivate) external returns (uint256) {
        uint256 id = messages.length;
        messages.push(Message(msg.sender, recipient, content, block.timestamp, isPrivate));
        if (recipient != address(0)) inbox[recipient].push(id);
        sent[msg.sender].push(id); return id;
    }
    function getMessage(uint256 id) external view returns (Message memory) {
        Message memory m = messages[id];
        if (m.isPrivate) require(msg.sender == m.sender || msg.sender == m.recipient, "private");
        return m;
    }
    function getPublicMessage(uint256 id) external view returns (address sender, string memory content, uint256 sentAt) {
        Message memory m = messages[id];
        require(!m.isPrivate, "private"); return (m.sender, m.content, m.sentAt);
    }
    function getInbox(address user) external view returns (uint256[] memory) { return inbox[user]; }
    function getSent(address user) external view returns (uint256[] memory) { return sent[user]; }
    function totalMessages() external view returns (uint256) { return messages.length; }
}