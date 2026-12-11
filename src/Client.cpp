#include "Collab.hpp"
#include <matjson.hpp>
using namespace geode::prelude;

ce::Client& ce::Client::get() { static Client c; return c; }

void ce::Client::copyInviteToClipboard() {
    // Clipboard only. Never log or display the code.
    // geode::utils::clipboard::write(code);  // TODO: code comes from the server's "created" reply
}

void ce::Client::handle(std::string const& json) {
    // TODO: parse {t:"add"|"remove"|"edit"|"cursor"|"chat"|"join_request"|"perm"|"sync"}.
    // For remote edits: set applyingRemote=true, mutate LevelEditorLayer, set it back to false.
    // Unknown object IDs from the other GD version: keep them as raw save-strings and re-emit untouched.
}
void ce::Client::create(std::string) {}
void ce::Client::join(std::string) {}
void ce::Client::sendAdd(int, std::string const&, std::string const&) {}
void ce::Client::sendRemove(std::string const&) {}
void ce::Client::sendCursor(float, float, float, bool) {}
void ce::Client::sendChat(std::string const&) {}
