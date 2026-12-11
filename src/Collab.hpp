#pragma once
#include <Geode/Geode.hpp>
#include <functional>
#include <string>

namespace ce {
    // Wire protocol version. Bump ONLY on breaking changes (see PROTOCOL.md).
    constexpr int PROTO = 1;

    // Which GD build produced this client; sent to the server for cross-version handling.
    inline const char* gdTag() {
    #ifdef CE_GD2209
        return "2.2091";
    #else
        return "2.2081";
    #endif
    }

    // RickGDPS gate: the mod does nothing on the original GD servers.
    bool isRgdps();

    // Transport abstraction so the WebSocket backend can be swapped (see CLAUDE_CODE_PROMPT.md).
    struct Transport {
        virtual ~Transport() = default;
        virtual void connect(std::string url) = 0;
        virtual void send(std::string const& json) = 0;
        virtual void close() = 0;
        std::function<void(std::string const&)> onMessage;
        std::function<void()> onOpen, onClose;
    };

    struct Client {
        static Client& get();
        bool connected = false;
        bool applyingRemote = false;   // guard: don't echo remote edits back
        std::string roomId;
        void create(std::string levelName);
        void join(std::string code);
        void sendAdd(int id, std::string const& saveString, std::string const& uid);
        void sendRemove(std::string const& uid);
        void sendCursor(float x, float y, float zoom, bool playtest);
        void sendChat(std::string const& text);
        void handle(std::string const& json);
        void copyInviteToClipboard(); // code is NEVER shown on screen
    };
}
