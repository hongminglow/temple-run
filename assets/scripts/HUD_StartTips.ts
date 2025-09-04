import { _decorator, Button, Component, Node } from "cc";
import { PlayerMovement } from "./PlayerMovement";
const { ccclass, property } = _decorator;

@ccclass("HUD_Starttips")
export class HUD_Starttips extends Component {
	@property(PlayerMovement)
	playerMovement: PlayerMovement;

	start() {
		if (this.playerMovement) {
			this.playerMovement.enabled = false;
		}
	}

	onDestroy() {
		// this.button.node.off(Button.EventType.CLICK, this.onButtonClick);
	}

	update(deltaTime: number) {}

	onButtonStart(event: EventListener) {
		if (this.playerMovement) {
			this.playerMovement.enabled = true;
			console.log("PlayerMovement enabled");
		} else {
			console.error("PlayerMovement not assigned to HUD_StartTips!");
		}

		this.node.active = false;
	}
}
