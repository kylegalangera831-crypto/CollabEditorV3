#include "Collab.hpp"
#include <Geode/modify/EditorUI.hpp>
#include <Geode/modify/LevelEditorLayer.hpp>
using namespace geode::prelude;

bool ce::isRgdps() {
    // TODO(Claude Code): read the active GD server base URL (what Server Switcher / GDPS Switcher sets)
    // and compare against the RickGDPS host. Hard-code the host in a constant, no setting, so it
    // cannot be pointed at robtopgames.com. Return false on any original-GD host.
    return true;
}

class $modify(CEEditorUI, EditorUI) {
    struct Fields { CCNode* dots = nullptr; float t = 0; };

    bool init(LevelEditorLayer* lel) {
        if (!EditorUI::init(lel)) return false;
        if (!ce::isRgdps()) return true;

        auto menu = CCMenu::create();
        menu->setID("collab-menu"_spr);
        auto spr = ButtonSprite::create("Collab", "goldFont.fnt", "GJ_button_02.png", .7f);
        auto btn = CCMenuItemSpriteExtra::create(spr, this, menu_selector(CEEditorUI::onCollab));
        menu->addChild(btn);
        auto ws = CCDirector::get()->getWinSize();
        menu->setPosition({ws.width - 50.f, ws.height - 60.f});
        this->addChild(menu, 100);

        m_fields->dots = CCNode::create();
        this->addChild(m_fields->dots, 99);
        this->schedule(schedule_selector(CEEditorUI::tick), 0.1f);
        return true;
    }

    void onCollab(CCObject*) {
        // TODO: popup with: Start session / Join (paste from clipboard) / Copy invite code /
        // Collaborators list (enable/disable/kick) / Share-level toggles / Chat. Streamer mode hides all codes.
    }

    void tick(float dt) {
        auto& c = ce::Client::get();
        if (!c.connected || !Mod::get()->getSettingValue<bool>("share-camera")) return;
        auto layer = m_editorLayer->m_objectLayer;
        auto ws = CCDirector::get()->getWinSize();
        auto p = layer->getPosition();
        float z = layer->getScale();
        // camera center in level coordinates
        c.sendCursor((-p.x + ws.width / 2) / z, (-p.y + ws.height / 2) / z, z, false);
    }
};

class $modify(CELevelEditor, LevelEditorLayer) {
    GameObject* createObject(int id, CCPoint pos, bool noUndo) {
        auto obj = LevelEditorLayer::createObject(id, pos, noUndo);
        auto& c = ce::Client::get();
        if (obj && c.connected && !c.applyingRemote) {
            // TODO: assign stable uid (userID + counter), store in a Fields map, send full save string
            // c.sendAdd(id, obj->getSaveString(this), uid);
        }
        return obj;
    }
    void removeObject(GameObject* obj, bool noUndo) {
        auto& c = ce::Client::get();
        if (obj && c.connected && !c.applyingRemote) {
            // TODO: c.sendRemove(uidOf(obj));
        }
        LevelEditorLayer::removeObject(obj, noUndo);
    }
};
