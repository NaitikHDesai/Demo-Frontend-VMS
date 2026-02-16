import {
  Divider,
  Menu,
  MenuItem,
  MenuList,
  useColorModeValue,
} from "@chakra-ui/react";
import React from "react";
import theme from "../../theme";
function MenuItemModal({
  page,
  openSettingsModal,
  camera,
  setWiFiModalOpen,
  openShareAccessModal,
  openModal,
  openShareModal,
  openRemoveSharedCameraModal,
  openRemoveCamera,
}) {
  const removeCameraColor = useColorModeValue(
    theme.colors.custom.lightModeRed,
    theme.colors.custom.darkModeRed
  );
  const menuBg = useColorModeValue(
    theme.colors.custom.lightModeBg,
    theme.colors.custom.darkModeBg
  );

  const secondaryTextColor = useColorModeValue(
    theme.colors.custom.lightSecondaryText,
    theme.colors.custom.darkSecondaryText
  );

  return page === "Cameras" ? (
    <MenuList
      fontSize="12px" // Decrease font size
      p={"15px"} // Adjust padding
      // minWidth="10px" // Set a minimum width for the menu
      // _hover={{ bg: "purple.100" }}
      bg={menuBg}
      border={"none"}
    >
      {/* {camera.status === "online" && ( */}
      <MenuItem
        _hover={{ bg: "custom.primary", color: "custom.lightModeText" }}
        bg={menuBg}
        onClick={() =>
          openSettingsModal(
            "Camera Settings",
            camera.deviceId,
            camera.name,
            camera.productType
          )
        }
      >
        Camera Settings
      </MenuItem>
      {/* )} */}
      {(camera.productType === "Wifi-S-Series" ||
        camera.productType === "Wifi-Augentix") && (
        <MenuItem
          _hover={{ bg: "custom.primary", color: "custom.lightModeText" }}
          onClick={() => setWiFiModalOpen(true)}
          bg={menuBg}
        >
          Wifi Config
        </MenuItem>
      )}
      {/* <MenuItem
        _hover={{ bg: "custom.primary" }}
        onClick={() => openShareAccessModal("Share Access", camera.deviceId)}
      >
        View Sharing Access
      </MenuItem> */}
      <MenuItem
        _hover={{ bg: "custom.primary", color: "custom.lightModeText" }}
        bg={menuBg}
        onClick={() => openModal("Rename Device", camera._id, camera.name)}
      >
        Rename Device
      </MenuItem>
      {/* <MenuItem _hover={{ bg: "custom.primary" }}>Pricing Plan</MenuItem> */}
      <Divider my={1} w={"90%"} borderColor={secondaryTextColor} ml={2} />{" "}
      {/* Divider added */}
      <MenuItem
        _hover={{ bg: "custom.primary", color: "custom.lightModeText" }}
        onClick={() =>
          openShareModal("Share Camera", camera.deviceId, camera.name)
        }
        bg={menuBg}
      >
        Grant access to another
      </MenuItem>
      <MenuItem
        _hover={{ bg: "custom.primary", color: "custom.lightModeText" }}
        onClick={() => openShareAccessModal("Share Access", camera.deviceId)}
        bg={menuBg}
      >
        Edit access rights to the camera
      </MenuItem>
      <Divider my={1} borderColor={secondaryTextColor} w={"90%"} ml={2} />{" "}
      {/* Divider added */}
      <MenuItem
        _hover={{ bg: "custom.primary", color: "custom.lightModeText" }}
        color={removeCameraColor}
        onClick={() => {
          openRemoveCamera("removeUserCamera", camera.deviceId);
        }}
        bg={menuBg}
      >
        Remove Camera
      </MenuItem>
    </MenuList>
  ) : page === "sharedCamera" ? (
    <MenuList
      fontSize="12px" // Decrease font size
      p={"15px"} // Adjust padding
      bg={menuBg}
    >
      <MenuItem
        _hover={{ bg: "custom.primary" }}
        color={removeCameraColor}
        bg={menuBg}
        onClick={() =>
          openRemoveSharedCameraModal("removeSharedAccess", camera.deviceId)
        }
      >
        Remove Camera
      </MenuItem>
    </MenuList>
  ) : (
    <MenuList
      fontSize="12px" // Decrease font size
      p={"15px"} // Adjust padding
    >
      <MenuItem
        _hover={{ bg: "custom.primary" }}
        color={removeCameraColor}
        // onClick={() =>
        //   openRemoveSharedCameraModal(
        //     "removeSharedAccess",
        //     camera.deviceId
        //   )
        // }
      >
        Remove Camera
      </MenuItem>
    </MenuList>
  );
}

export default MenuItemModal;
